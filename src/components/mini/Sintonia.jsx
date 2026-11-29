import { useCallback, useEffect, useRef, useState } from "react";
import { glitch } from "../../lib/anim.js";

/**
 * ENS-01 · SINTONIA
 *
 * A informação só existe enquanto o dial está na portadora. O jogador varre a
 * faixa, acha o chiado mais alto e, quando entra na banda, uma voz lê um código
 * de cinco caracteres. O receptor deriva sozinho enquanto lê: fora da faixa, a
 * leitura morre e volta do primeiro caractere. Ouvir inteiro destrava o campo
 * de registro; acertar o código revela o identificador.
 *
 * Por que clipes por caractere: nenhum TTS lê "5A4B8" como sequência — ele
 * tenta pronunciar como palavra. public/voz tem 18 amostras curtas (0–9, A–H) e
 * o cliente só agenda buffers, sem baixar modelo no navegador.
 */

const FM_MIN = 87.5;
const FM_MAX = 108.0;
const FM_ALVO = 103.7;
const BANDA = 0.35;          // meia-largura da portadora, em MHz
const ESTABILIZA_MS = 650;   // tempo dentro da faixa antes de a voz começar
const PERDE_MS = 550;        // tolerância fora da faixa antes de cortar a leitura
const PAUSA_PAR = 1.0;       // entre os dois caracteres do par, em segundos
const PAUSA_GRUPO = 2.5;     // entre um par e o próximo, em segundos
const DERIVA_MS = 400;
const DERIVA_BASE = 0.036;   // deriva térmica por passo, em MHz
const DERIVA_RUIDO = 0.012;
const IDENTIFICADOR = "server-projeto-ram";

const DIGITOS = "0123456789";
const LETRAS = "ABCDEFGH";

/** Padrão dígito-letra-dígito-letra-dígito: obriga as duas famílias de som. */
function sortearCodigo() {
  const d = () => DIGITOS[Math.floor(Math.random() * DIGITOS.length)];
  const l = () => LETRAS[Math.floor(Math.random() * LETRAS.length)];
  return [d(), l(), d(), l(), d()].join("");
}

// Atalho de desenvolvimento: ?codigo=5A4B8 fixa a leitura (eliminado no build).
const CODIGO_DEV = (() => {
  if (!import.meta.env.DEV || typeof location === "undefined") return "";
  const cru = new URLSearchParams(location.search).get("codigo") || "";
  const limpo = cru.toUpperCase().replace(/[^0-9A-H]/g, "").slice(0, 5);
  return limpo.length === 5 ? limpo : "";
})();

const TEXTO = {
  repouso: "receptor em repouso",
  busca: "varrendo a faixa",
  lendo: "recebendo",
  perdido: "sinal perdido",
  codigo: "leitura completa",
  feito: "escuta registrada",
};

function Moldura({ fase, children, dica }) {
  return (
    <div className="inst ens">
      <header className="inst__head">
        <span className="inst__id">
          {fase.cod} / {fase.func}
        </span>
        <h3 className="inst__title">{fase.nome}</h3>
        {dica ? <p className="inst__desc">{dica}</p> : null}
      </header>
      {children}
    </div>
  );
}

export function Sintonia({ fase, onWin }) {
  const [seq] = useState(() => CODIGO_DEV || sortearCodigo());
  const [ligado, setLigado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [freq, setFreq] = useState(91.0);
  const [forca, setForca] = useState(0);
  const [dentro, setDentro] = useState(false);
  const [estado, setEstado] = useState("repouso");
  const [ouvidos, setOuvidos] = useState(0);
  const [entrada, setEntrada] = useState("");
  const [erro, setErro] = useState("");
  const [repetindo, setRepetindo] = useState(false);

  const ctxRef = useRef(null);
  const nosRef = useRef(null);
  const vozesRef = useRef(null);
  const freqRef = useRef(freq);
  const estadoRef = useRef(estado);
  const naBandaRef = useRef(false);
  const dentroDesdeRef = useRef(0);
  const foraDesdeRef = useRef(0);
  const leituraRef = useRef({ id: 0, timers: [], fontes: [] });
  const winRef = useRef(onWin);
  const fimRef = useRef(false);
  const vivoRef = useRef(true);

  freqRef.current = freq;
  estadoRef.current = estado;
  winRef.current = onWin;

  const setEst = useCallback((novo) => {
    estadoRef.current = novo;
    setEstado(novo);
  }, []);

  const pararLeitura = useCallback(() => {
    leituraRef.current.id += 1;
    leituraRef.current.timers.forEach(clearTimeout);
    leituraRef.current.timers = [];
    leituraRef.current.fontes.forEach((fonte) => {
      try { fonte.stop(); } catch { /* já parada */ }
    });
    leituraRef.current.fontes = [];
  }, []);

  const desligar = useCallback(() => {
    pararLeitura();
    const nos = nosRef.current;
    const ctx = ctxRef.current;
    if (ctx && nos) {
      try {
        nos.master.gain.cancelScheduledValues(ctx.currentTime);
        nos.master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
        setTimeout(() => {
          try { nos.ruido.stop(); nos.tom.stop(); } catch { /* já parados */ }
          ctx.close().catch(() => {});
        }, 180);
      } catch { /* contexto morto */ }
    } else if (ctx) {
      ctx.close().catch(() => {});
    }
    nosRef.current = null;
    ctxRef.current = null;
    vozesRef.current = null;
    naBandaRef.current = false;
    dentroDesdeRef.current = 0;
    foraDesdeRef.current = 0;
    setLigado(false);
    setCarregando(false);
    setDentro(false);
    setOuvidos(0);
    setEntrada("");
    setRepetindo(false);
    setEst("repouso");
  }, [pararLeitura, setEst]);

  useEffect(() => {
    vivoRef.current = true;
    return () => {
      vivoRef.current = false;
      desligar();
    };
  }, [desligar]);

  async function ligar() {
    if (ctxRef.current) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      ctxRef.current = ctx;
      // Não esperar a promessa: se o navegador bloquear o áudio, o ensaio
      // ainda precisa montar a tela em vez de ficar mudo e travado.
      ctx.resume().catch(() => {});

      // ruído branco em loop: é o chiado que guia a busca
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const dados = buf.getChannelData(0);
      for (let i = 0; i < dados.length; i += 1) dados[i] = Math.random() * 2 - 1;
      const ruido = ctx.createBufferSource();
      ruido.buffer = buf;
      ruido.loop = true;

      const banda = ctx.createBiquadFilter();
      banda.type = "bandpass";
      banda.Q.value = 5;

      const gRuido = ctx.createGain();
      gRuido.gain.value = 0.02;

      const tom = ctx.createOscillator();
      tom.type = "sine";
      tom.frequency.value = 620;
      const gTom = ctx.createGain();
      gTom.gain.value = 0;

      // canal da voz: cada clipe entra aqui, com corte de rádio
      const voz = ctx.createGain();
      voz.gain.value = 1;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 380;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3200;

      const master = ctx.createGain();
      master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;

      ruido.connect(banda).connect(gRuido).connect(master);
      tom.connect(gTom).connect(master);
      voz.connect(hp).connect(lp).connect(master);
      master.connect(comp).connect(ctx.destination);
      ruido.start();
      tom.start();
      master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.35);

      nosRef.current = { ruido, banda, gRuido, tom, gTom, voz, master };
      setLigado(true);
      setEst("busca");
      setErro("");
      setCarregando(true);

      // só as amostras do código desta sessão (5 arquivos, ~30 kB)
      const chars = [...new Set(seq.split(""))];
      const mapa = new Map();
      await Promise.all(chars.map(async (ch) => {
        const resp = await fetch(`${import.meta.env.BASE_URL}voz/${ch.toLowerCase()}.wav`);
        if (!resp.ok) throw new Error(`voz ${ch}: HTTP ${resp.status}`);
        const bytes = await resp.arrayBuffer();
        mapa.set(ch, await ctx.decodeAudioData(bytes));
      }));
      if (!vivoRef.current || ctxRef.current !== ctx) return;
      vozesRef.current = mapa;
      setCarregando(false);
    } catch {
      if (!vivoRef.current) return;
      desligar();
      setErro("as amostras de voz não carregaram — recarregue a página e ligue de novo.");
    }
  }

  /** Agenda a leitura inteira; o monitor de banda pode cortar no meio. */
  const tocar = useCallback((aoTerminar, exigirBanda = true) => {
    const ctx = ctxRef.current;
    const nos = nosRef.current;
    const vozes = vozesRef.current;
    if (!ctx || !nos || !vozes) return;

    const id = ++leituraRef.current.id;
    leituraRef.current.timers.forEach(clearTimeout);
    leituraRef.current.timers = [];

    let at = 0.08;
    seq.split("").forEach((ch, i) => {
      const buf = vozes.get(ch);
      if (!buf) return;
      const quando = at;
      leituraRef.current.timers.push(setTimeout(() => {
        if (leituraRef.current.id !== id) return;
        if (exigirBanda && Math.abs(freqRef.current - FM_ALVO) > BANDA) return;
        const fonte = ctx.createBufferSource();
        fonte.buffer = buf;
        fonte.connect(nos.voz);
        fonte.start();
        leituraRef.current.fontes.push(fonte);
        setOuvidos(i + 1);
      }, quando * 1000));
      at += buf.duration;
      // A leitura é em pares (dígito-letra): 1 s dentro do par, 2,5 s entre
      // pares. O vão entre pares é a janela para corrigir a deriva.
      if (i < seq.length - 1) at += i % 2 === 0 ? PAUSA_PAR : PAUSA_GRUPO;
    });

    leituraRef.current.timers.push(setTimeout(() => {
      if (leituraRef.current.id !== id) return;
      aoTerminar?.();
    }, (at + 0.35) * 1000));
  }, [seq]);

  const iniciarLeitura = useCallback(() => {
    if (estadoRef.current !== "busca" && estadoRef.current !== "perdido") return;
    setEst("lendo");
    setEntrada("");
    setErro("");
    setOuvidos(0);
    tocar(() => {
      setEst("codigo");
      setEntrada("");
    });
  }, [tocar, setEst]);

  const abortar = useCallback(() => {
    pararLeitura();
    setOuvidos(0);
    setEntrada("");
    setEst("perdido");
  }, [pararLeitura, setEst]);

  // Monitor de faixa + ganhos do rádio. Um intervalo só, lendo refs, para não
  // recriar timeouts a cada re-render do dial.
  useEffect(() => {
    if (!ligado) return undefined;
    const id = setInterval(() => {
      const ctx = ctxRef.current;
      const nos = nosRef.current;
      if (!ctx || !nos) return;

      const d = Math.abs(freqRef.current - FM_ALVO);
      const prox = Math.max(0, 1 - d / 9);
      const naBanda = d <= BANDA;
      const t = ctx.currentTime;

      setForca(Math.round(prox * 100));
      // A estática cresce perto da portadora (pedido do autor); dentro da
      // banda ela vira cama baixa para a voz passar por cima.
      nos.gRuido.gain.setTargetAtTime(
        naBanda ? 0.022 : 0.012 + 0.16 * prox ** 2,
        t,
        0.07
      );
      nos.banda.frequency.setTargetAtTime(340 + prox * 2100, t, 0.07);
      nos.gTom.gain.setTargetAtTime(naBanda ? 0.016 : 0, t, 0.05);

      if (naBanda !== naBandaRef.current) {
        naBandaRef.current = naBanda;
        setDentro(naBanda);
      }

      const agora = performance.now();
      const est = estadoRef.current;

      if (naBanda) {
        foraDesdeRef.current = 0;
        if (!dentroDesdeRef.current) dentroDesdeRef.current = agora;
        if (
          (est === "busca" || est === "perdido") &&
          vozesRef.current &&
          agora - dentroDesdeRef.current >= ESTABILIZA_MS
        ) {
          iniciarLeitura();
        }
      } else {
        dentroDesdeRef.current = 0;
        if (est === "lendo") {
          if (!foraDesdeRef.current) foraDesdeRef.current = agora;
          else if (agora - foraDesdeRef.current >= PERDE_MS) abortar();
        }
      }
    }, 110);
    return () => clearInterval(id);
  }, [ligado, iniciarLeitura, abortar]);

  // Deriva térmica: só existe enquanto a leitura está acontecendo. Sem isso,
  // "segurar a portadora" seria deixar o slider parado — não é enigma.
  useEffect(() => {
    if (estado !== "lendo") return undefined;
    const direcao = Math.random() < 0.5 ? -1 : 1;
    const id = setInterval(() => {
      setFreq((atual) => {
        const passo = direcao * DERIVA_BASE + (Math.random() - 0.5) * DERIVA_RUIDO * 2;
        const alvo = Math.min(FM_MAX, Math.max(FM_MIN, atual + passo));
        return Math.round(alvo * 1000) / 1000;
      });
    }, DERIVA_MS);
    return () => clearInterval(id);
  }, [estado]);

  function conferir(evento) {
    evento.preventDefault();
    if (estado !== "codigo") return;

    const tentativa = entrada.toUpperCase().replace(/[^0-9A-H]/g, "");
    if (tentativa.length !== seq.length) {
      setErro("o registro exige os cinco caracteres");
      return;
    }
    if (tentativa !== seq) {
      setErro("código não confere — o registro exige a sequência exata");
      setEntrada("");
      glitch(0.9);
      return;
    }

    pararLeitura();
    setRepetindo(false);
    setErro("");
    setEst("feito");
    // Deixa o identificador na tela antes de a cadeia desmontar o ensaio.
    setTimeout(() => {
      if (fimRef.current) return;
      fimRef.current = true;
      winRef.current({ usuario: IDENTIFICADOR });
    }, 3000);
  }

  function reouvir() {
    if (estado !== "codigo" || repetindo) return;
    setRepetindo(true);
    setOuvidos(0);
    tocar(() => setRepetindo(false), false);
  }

  let leituraEstado = TEXTO[estado];
  if (carregando) leituraEstado = "carregando voz…";
  else if (estado === "busca" && dentro) leituraEstado = "portadora — estabilizando";
  else if (estado === "lendo") leituraEstado = `recebendo ${ouvidos}/${seq.length}`;

  const aceso = estado === "lendo" || estado === "codigo" || estado === "feito";

  return (
    <Moldura
      fase={fase}
      dica="A estática cresce perto da portadora. Quando ela abrir, uma voz lê um código de cinco caracteres, em pares — e o dial escorrega sozinho. Fora da faixa, a leitura morre e volta do começo."
    >
      <div className="radio">
        <div className="radio__dial">
          <div className="radio__num">
            {freq.toFixed(2)}
            <span>MHz</span>
          </div>
          <div className="radio__sig" aria-hidden="true">
            <i style={{ width: `${forca}%` }} data-quente={dentro} />
          </div>
          <div className="radio__scale">
            <span>{FM_MIN.toFixed(1)}</span>
            <span>{((FM_MIN + FM_MAX) / 2).toFixed(1)}</span>
            <span>{FM_MAX.toFixed(1)}</span>
          </div>
          <input
            className="radio__range"
            type="range"
            min={FM_MIN}
            max={FM_MAX}
            step={0.1}
            value={freq}
            disabled={!ligado || estado === "feito"}
            onChange={(evento) => setFreq(Number(evento.target.value))}
            aria-label="Frequência em MHz"
          />
        </div>

        <div className="radio__lado">
          {!ligado ? (
            <button className="btn btn--ghost" type="button" onClick={ligar}>
              Ligar receptor
            </button>
          ) : (
            <button className="btn btn--ghost" type="button" onClick={desligar} disabled={estado === "feito"}>
              Desligar
            </button>
          )}
          <p className="radio__estado" data-on={aceso}>
            {leituraEstado}
          </p>
          <div
            className="escuta"
            role="img"
            aria-label={`caracteres recebidos: ${ouvidos} de ${seq.length}`}
          >
            {Array.from({ length: seq.length }, (_, i) => (
              <i key={i} data-on={i < ouvidos} data-fim-par={i === 1 || i === 3} />
            ))}
          </div>
        </div>
      </div>

      {carregando ? <p className="inst__nota">carregando as amostras de voz…</p> : null}
      {erro ? <p className="inst__erro">{erro}</p> : null}
      {estado === "perdido" ? (
        <p className="inst__erro">sinal perdido — a leitura recomeça quando a portadora voltar.</p>
      ) : null}

      {estado === "codigo" ? (
        <form className="escuta__form" onSubmit={conferir}>
          <label htmlFor="ram-codigo">
            código de escuta
            <input
              id="ram-codigo"
              value={entrada}
              onChange={(evento) => {
                const limpo = evento.target.value
                  .toUpperCase()
                  .replace(/[^0-9A-H]/g, "")
                  .slice(0, seq.length);
                setEntrada(limpo);
                setErro("");
              }}
              maxLength={seq.length}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="•••••"
              /* eslint-disable-next-line jsx-a11y/no-autofocus */
              autoFocus
            />
          </label>
          <button
            className="btn btn--mini"
            type="submit"
            disabled={entrada.length !== seq.length || repetindo}
          >
            registrar
          </button>
          <button
            className="btn btn--ghost btn--mini"
            type="button"
            onClick={reouvir}
            disabled={repetindo}
          >
            {repetindo ? "repetindo…" : "ouvir de novo"}
          </button>
        </form>
      ) : null}

      {estado === "feito" ? (
        <div className="transmissao">
          <span className="transmissao__tag">IDENTIFICADOR RECUPERADO</span>
          <p className="ens__cred">{IDENTIFICADOR}</p>
          <p className="transmissao__fim">anote. a chave não está nesta faixa.</p>
        </div>
      ) : (
        <p className="inst__nota">
          use fone: a voz é baixa sob a estática e o dial escorrega enquanto você ouve.
        </p>
      )}
    </Moldura>
  );
}
