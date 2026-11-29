import { useEffect, useRef, useState } from "react";
import { glitch } from "../../lib/anim.js";

/**
 * ENS-01 · SINTONIA
 *
 * O receptor opera numa faixa de FM. A estática cresce perto da portadora; ao
 * entrar na banda, uma voz lê OITO PARES (dígito + letra), com 1 s entre os
 * dois caracteres do par e 2,5 s entre pares. O dial deriva durante a leitura —
 * sair da faixa corta a voz, zera a seleção e a leitura recomeça.
 *
 * O código é montado num GRID 8×8 (linhas 1–8, colunas A–H): o jogador clica
 * os pares na ordem ouvida, inclusive durante os vãos entre pares. O canvas de
 * ondas mostra o estado da portadora: fora de sintonia, onda curta e agitada;
 * dentro, onda larga e calma. A frequência é sorteada por partida.
 *
 * A voz é pré-renderizada em public/voz (18 clipes), porque nenhum TTS lê
 * "5A4B8C3D" como sequência — ele tenta pronunciar como palavra.
 */

const FM_MIN = 87.5;
const FM_MAX = 108.0;
const BANDA = 0.35;          // meia-largura da portadora, em MHz
const ESTABILIZA_MS = 650;   // tempo dentro da faixa antes de a voz começar
const PERDE_MS = 550;        // tolerância fora da faixa antes de cortar a leitura
const PAUSA_PAR = 1.0;       // entre o dígito e a letra do mesmo par
const PAUSA_GRUPO = 2.5;     // entre um par e o próximo
const DERIVA_MS = 400;
const DERIVA_BASE = 0.036;   // deriva térmica por passo, em MHz
const DERIVA_RUIDO = 0.012;
const PARES = 8;             // oito pares = dezesseis caracteres falados
const IDENTIFICADOR = "server-projeto-ram";
const LETRAS = "ABCDEFGH";
const NUMEROS = [1, 2, 3, 4, 5, 6, 7, 8];

/** Sorteia PARES células únicas do grid 1–8 × A–H. */
function sortearPares() {
  const usados = new Set();
  const out = [];
  while (out.length < PARES) {
    const n = 1 + Math.floor(Math.random() * 8);
    const l = LETRAS[Math.floor(Math.random() * 8)];
    const par = `${n}${l}`;
    if (usados.has(par)) continue;
    usados.add(par);
    out.push(par);
  }
  return out;
}

// Atalhos de desenvolvimento (o bloco some no build):
// ?codigo=5A4B8C3D5E5F1G2H fixa os oito pares; ?freq=103.7 fixa a portadora.
const CODIGO_DEV = (() => {
  if (!import.meta.env.DEV || typeof location === "undefined") return null;
  const cru = (new URLSearchParams(location.search).get("codigo") || "")
    .toUpperCase()
    .replace(/[^0-9A-H]/g, "");
  if (cru.length !== PARES * 2) return null;
  const pares = cru.match(/.{2}/g) || [];
  return pares.every((p) => /^[1-8][A-H]$/.test(p)) ? pares : null;
})();

const FREQ_DEV = (() => {
  if (!import.meta.env.DEV || typeof location === "undefined") return 0;
  const q = Number(new URLSearchParams(location.search).get("freq"));
  return Number.isFinite(q) && q >= FM_MIN && q <= FM_MAX ? Math.round(q * 10) / 10 : 0;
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
  const [seq] = useState(() => CODIGO_DEV || sortearPares());
  const [alvo] = useState(() => FREQ_DEV || Math.round((92 + Math.random() * 14) * 10) / 10);
  const [ligado, setLigado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [freq, setFreq] = useState(91.0);
  const [forca, setForca] = useState(0);
  const [dentro, setDentro] = useState(false);
  const [estado, setEstado] = useState("repouso");
  const [ouvidos, setOuvidos] = useState(0);
  const [sel, setSel] = useState([]);
  const [erro, setErro] = useState("");
  const [repetindo, setRepetindo] = useState(false);

  const ctxRef = useRef(null);
  const nosRef = useRef(null);
  const vozesRef = useRef(null);
  const freqRef = useRef(freq);
  const alvoRef = useRef(alvo);
  const estadoRef = useRef(estado);
  const ligadoRef = useRef(ligado);
  const naBandaRef = useRef(false);
  const dentroDesdeRef = useRef(0);
  const foraDesdeRef = useRef(0);
  const leituraRef = useRef({ id: 0, timers: [], fontes: [] });
  const winRef = useRef(onWin);
  const fimRef = useRef(false);
  const vivoRef = useRef(true);
  const ondaRef = useRef(null);

  freqRef.current = freq;
  alvoRef.current = alvo;
  estadoRef.current = estado;
  ligadoRef.current = ligado;
  winRef.current = onWin;

  const setEst = (novo) => {
    estadoRef.current = novo;
    setEstado(novo);
  };

  const pararLeitura = () => {
    leituraRef.current.id += 1;
    leituraRef.current.timers.forEach(clearTimeout);
    leituraRef.current.timers = [];
    leituraRef.current.fontes.forEach((fonte) => {
      try { fonte.stop(); } catch { /* já parada */ }
    });
    leituraRef.current.fontes = [];
  };

  const desligar = () => {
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
    setSel([]);
    setRepetindo(false);
    setEst("repouso");
  };

  useEffect(() => {
    vivoRef.current = true;
    return () => {
      vivoRef.current = false;
      desligar();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ligar() {
    if (ctxRef.current) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      ctxRef.current = ctx;
      ctx.resume().catch(() => {});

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

      const chars = [...new Set(seq.join("").split(""))];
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

  /** Agenda os dezesseis clipes; o monitor de banda pode cortar no meio. */
  const tocar = (aoTerminar, exigirBanda = true) => {
    const ctx = ctxRef.current;
    const nos = nosRef.current;
    const vozes = vozesRef.current;
    if (!ctx || !nos || !vozes) return;

    const id = ++leituraRef.current.id;
    leituraRef.current.timers.forEach(clearTimeout);
    leituraRef.current.timers = [];
    setOuvidos(0);

    const chars = seq.flatMap((par) => [par[0], par[1]]);
    let at = 0.08;
    chars.forEach((ch, i) => {
      const buf = vozes.get(ch);
      if (!buf) return;
      const quando = at;
      leituraRef.current.timers.push(setTimeout(() => {
        if (leituraRef.current.id !== id) return;
        if (exigirBanda && Math.abs(freqRef.current - alvoRef.current) > BANDA) return;
        const fonte = ctx.createBufferSource();
        fonte.buffer = buf;
        fonte.connect(nos.voz);
        fonte.start();
        leituraRef.current.fontes.push(fonte);
        if (i % 2 === 1) setOuvidos((i + 1) / 2);
      }, quando * 1000));
      at += buf.duration;
      if (i < chars.length - 1) at += i % 2 === 0 ? PAUSA_PAR : PAUSA_GRUPO;
    });

    leituraRef.current.timers.push(setTimeout(() => {
      if (leituraRef.current.id !== id) return;
      aoTerminar?.();
    }, (at + 0.35) * 1000));
  };

  const iniciarLeitura = () => {
    if (estadoRef.current !== "busca" && estadoRef.current !== "perdido") return;
    setEst("lendo");
    setErro("");
    setOuvidos(0);
    setSel([]);
    tocar(() => setEst("codigo"));
  };

  const abortar = () => {
    pararLeitura();
    setOuvidos(0);
    setSel([]);
    setEst("perdido");
  };

  // Monitor de faixa + ganhos do rádio.
  useEffect(() => {
    if (!ligado) return undefined;
    const id = setInterval(() => {
      const ctx = ctxRef.current;
      const nos = nosRef.current;
      if (!ctx || !nos) return;

      const d = Math.abs(freqRef.current - alvoRef.current);
      const prox = Math.max(0, 1 - d / 9);
      const naBanda = d <= BANDA;
      const t = ctx.currentTime;

      setForca(Math.round(prox * 100));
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ligado]);

  // Deriva térmica: só durante a leitura. Os vãos de 2,5 s são a janela para
  // corrigir o dial sem perder o par que acabou de tocar.
  useEffect(() => {
    if (estado !== "lendo") return undefined;
    const direcao = Math.random() < 0.5 ? -1 : 1;
    const id = setInterval(() => {
      setFreq((atual) => {
        const passo = direcao * DERIVA_BASE + (Math.random() - 0.5) * DERIVA_RUIDO * 2;
        const novo = Math.min(FM_MAX, Math.max(FM_MIN, atual + passo));
        return Math.round(novo * 1000) / 1000;
      });
    }, DERIVA_MS);
    return () => clearInterval(id);
  }, [estado]);

  // Ondas: fora da portadora, alta frequência e amplitude baixa; em fase,
  // um seno largo e calmo. Desenhado em rAF, fora do ciclo do React.
  useEffect(() => {
    const c = ondaRef.current;
    if (!c) return undefined;
    const ctx = c.getContext("2d");
    let raf = 0;

    const desenhar = (agora) => {
      const w = c.width;
      const h = c.height;
      const t = agora / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0a0c0a";
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(237, 234, 227, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const d = Math.abs(freqRef.current - alvoRef.current);
      const aceso = ligadoRef.current;
      const emFase = aceso && d <= BANDA;
      const prox = Math.max(0, 1 - d / 10);
      const ciclos = emFase ? 1.4 : 6 + d * 2.0;
      const amp = aceso ? (emFase ? 28 : 5 + 10 * prox) : 0;

      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const env = Math.sin((x / w) * Math.PI);
        const ruido = emFase ? 0 : (Math.random() - 0.5) * 9;
        const y = h / 2 +
          Math.sin((x / w) * Math.PI * 2 * ciclos + t * (emFase ? 2.2 : 7)) * amp * env +
          ruido * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = emFase ? "#d9a54a" : "#c0553c";
      ctx.lineWidth = emFase ? 2.2 : 1.2;
      ctx.shadowBlur = emFase ? 14 : 0;
      ctx.shadowColor = "#d9a54a";
      ctx.stroke();
      ctx.shadowBlur = 0;

      raf = requestAnimationFrame(desenhar);
    };

    raf = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(raf);
  }, []);

  function conferir(evento) {
    evento.preventDefault();
    if (estado !== "codigo") return;

    if (sel.length !== seq.length) {
      setErro("selecione os oito pares no grid");
      return;
    }
    if (sel.join("") !== seq.join("")) {
      setErro("código não confere — o registro exige a sequência exata");
      setSel([]);
      glitch(0.9);
      return;
    }

    pararLeitura();
    setRepetindo(false);
    setErro("");
    setEst("feito");
    setTimeout(() => {
      if (fimRef.current) return;
      fimRef.current = true;
      winRef.current({ usuario: IDENTIFICADOR });
    }, 3000);
  }

  function escolher(par) {
    if (estado !== "lendo" && estado !== "codigo") return;
    if (sel.includes(par) || sel.length >= seq.length) return;
    setSel([...sel, par]);
    setErro("");
  }

  function reouvir() {
    if (estado !== "codigo" || repetindo) return;
    setRepetindo(true);
    tocar(() => setRepetindo(false), false);
  }

  let leituraEstado = TEXTO[estado];
  if (carregando) leituraEstado = "carregando voz…";
  else if (estado === "busca" && dentro) leituraEstado = "portadora — estabilizando";
  else if (estado === "lendo") leituraEstado = `recebendo ${ouvidos}/${seq.length} pares`;
  else if (estado === "codigo") leituraEstado = `leitura completa — ${sel.length}/${seq.length} no grid`;

  const aceso = estado === "lendo" || estado === "codigo" || estado === "feito";
  const disponivel = estado === "lendo" || estado === "codigo";

  return (
    <Moldura
      fase={fase}
      dica="A estática cresce perto da portadora. Quando ela abrir, a voz lê oito pares — e o dial escorrega sozinho. Selecione os pares no grid enquanto ouve; fora da faixa, a leitura morre e a seleção zera."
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
          <div className="escuta escuta--pares" role="img" aria-label={`pares recebidos: ${ouvidos} de ${seq.length}`}>
            {Array.from({ length: seq.length }, (_, i) => (
              <i key={i} data-on={i < ouvidos} />
            ))}
          </div>
        </div>
      </div>

      <div className="onda">
        <canvas ref={ondaRef} width={460} height={90} aria-hidden="true" />
        <span className="onda__tag" data-on={dentro}>
          {dentro ? "em fase" : ligado ? "fora de fase" : "portadora em repouso"}
        </span>
      </div>

      {carregando ? <p className="inst__nota">carregando as amostras de voz…</p> : null}
      {erro ? <p className="inst__erro">{erro}</p> : null}
      {estado === "perdido" ? (
        <p className="inst__erro">sinal perdido — a leitura recomeça quando a portadora voltar.</p>
      ) : null}

      <form className="grade__form" onSubmit={conferir}>
        <div className="grade" role="group" aria-label="grid de seleção 1 a 8 por A a H">
          <div className="grade__linha grade__linha--head">
            <span className="grade__canto" />
            {LETRAS.split("").map((l) => (
              <span key={l} className="grade__col">{l}</span>
            ))}
          </div>
          {NUMEROS.map((n) => (
            <div key={n} className="grade__linha">
              <span className="grade__row">{n}</span>
              {LETRAS.split("").map((l) => {
                const par = `${n}${l}`;
                const idx = sel.indexOf(par);
                return (
                  <button
                    key={par}
                    type="button"
                    className="grade__c"
                    data-sel={idx >= 0}
                    disabled={!disponivel || estado === "feito"}
                    onClick={() => escolher(par)}
                    aria-label={`célula ${par}`}
                  >
                    {idx >= 0 ? (
                      <>
                        <b>{idx + 1}</b>
                        <span>{par}</span>
                      </>
                    ) : (
                      par
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="grade__acoes">
          <span>selecionados <b>{sel.length}/{seq.length}</b></span>
          <span className="inst__nota">clique na ordem ouvida</span>
          <button className="btn btn--ghost btn--mini" type="button" onClick={() => setSel([])} disabled={!sel.length}>
            limpar
          </button>
          <button className="btn btn--ghost btn--mini" type="button" onClick={() => setSel(sel.slice(0, -1))} disabled={!sel.length}>
            desfazer
          </button>
          <button className="btn btn--mini" type="submit" disabled={estado !== "codigo" || sel.length !== seq.length || repetindo}>
            registrar
          </button>
          <button className="btn btn--ghost btn--mini" type="button" onClick={reouvir} disabled={estado !== "codigo" || repetindo}>
            {repetindo ? "repetindo…" : "ouvir de novo"}
          </button>
        </div>
      </form>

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
