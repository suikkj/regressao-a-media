import { useEffect, useRef, useState } from "react";
import { glitch } from "../../lib/anim.js";

/**
 * ENS-01 · SINTONIA
 *
 * A estação transmite SEM PARAR. Oito pares em sequência, em loop de 24 s.
 * Sintonizar a portadora só torna a voz audível: fora da faixa ela fica
 * enterrada no chiado, mas a transmissão continua rodando. Sair da faixa não
 * reinicia nada — o que já foi capturado fica preso no painel, em ordem.
 *
 * A cada 3 s a portadora salta 3–10 MHz. Em cada janela a voz lê um par
 * (dígito + letra, 1 s entre os dois). O par só é capturado se o dial estiver
 * em faixa durante a leitura dos DOIS caracteres; um caractere sozinho deixa o
 * par "em curso" e a volta seguinte completa. Quando os oito pares estão
 * capturados, a estação sai do ar e o grid é liberado.
 *
 * A voz é pré-renderizada em public/voz (18 clipes); chiado, estalo e hum são
 * sintetizados no cliente. O alvo NÃO é exibido — a onda e a estática guiam.
 *
 * Atalhos de desenvolvimento (o bloco some no build):
 *   ?codigo=5A4B8C3D5E5F1G2H  fixa os oito pares
 *   ?freq=103.7               fixa o dial inicial
 *   ?fixo=1                   congela a portadora (não salta a cada 3 s)
 *   ?semderiva=1              desliga a deriva do dial (só para E2E)
 */

const FM_MIN = 97.0;
const FM_MAX = 220.0;
const FM_INICIAL = 158.5;
const BANDA = 2.0;            // meia-largura da portadora, em MHz
const PROX_RANGE = 45;        // alcance do gradiente da estática
const JANELA = 3.0;           // duração de cada janela/alvo
const INICIO_PAR = 1.2;       // dígito, em segundos dentro da janela
const FIM_PAR = 2.2;          // letra (1 s depois do dígito)
const CHECAGEM_MS = 400;      // margem para sintonizar depois de o caractere começar
const LOOP = JANELA * 8;      // 24 s por volta
const DERIVA_MS = 400;
const DERIVA_BASE = 0.018;
const DERIVA_RUIDO = 0.006;
const PARES = 8;
const SALTO_MIN = 3;
const SALTO_MAX = 10;
const VOLUME_INICIAL = 0.8;
const VOLUME_CHAVE = "ram.sintonia.volume";
const IDENTIFICADOR = "server-projeto-ram";
const LETRAS = "ABCDEFGH";
const NUMEROS = [1, 2, 3, 4, 5, 6, 7, 8];

/** Lê o volume salvo (0–1); qualquer coisa estranha cai no padrão. */
function lerVolume() {
  try {
    const bruto = typeof localStorage === "undefined" ? null : localStorage.getItem(VOLUME_CHAVE);
    if (bruto !== null) {
      const v = Number(bruto);
      if (Number.isFinite(v) && v >= 0 && v <= 1) return v;
    }
  } catch { /* storage bloqueado */ }
  return VOLUME_INICIAL;
}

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

const FIXO_DEV = (() => {
  if (!import.meta.env.DEV || typeof location === "undefined") return false;
  const q = new URLSearchParams(location.search).get("fixo");
  return q === "1" || q === "true";
})();

const SEM_DERIVA_DEV = (() => {
  if (!import.meta.env.DEV || typeof location === "undefined") return false;
  const q = new URLSearchParams(location.search).get("semderiva");
  return q === "1" || q === "true";
})();

const TEXTO = {
  repouso: "receptor em repouso",
  lendo: "transmissão contínua",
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
  const [freq, setFreq] = useState(FM_INICIAL);
  const [ligado, setLigado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [forca, setForca] = useState(0);
  const [dentro, setDentro] = useState(false);
  const [estado, setEstado] = useState("repouso");
  const [sel, setSel] = useState([]);
  const [janelas, setJanelas] = useState(() => Array(PARES).fill(""));
  const [volta, setVolta] = useState(0);
  const [volume, setVolume] = useState(() => lerVolume());
  const [erro, setErro] = useState("");

  const ctxRef = useRef(null);
  const nosRef = useRef(null);
  const vozesRef = useRef(null);
  const volumeRef = useRef(volume);
  const freqRef = useRef(freq);
  const alvoRef = useRef(FREQ_DEV || Math.round((FM_MIN + Math.random() * (FM_MAX - FM_MIN)) * 10) / 10);
  const estadoRef = useRef(estado);
  const ligadoRef = useRef(ligado);
  const naBandaRef = useRef(false);
  const capturaRef = useRef({
    d: Array(PARES).fill(false),
    l: Array(PARES).fill(false),
    ok: Array(PARES).fill(false),
  });
  const transmissaoRef = useRef({ id: 0, timers: [], fontes: [] });
  const loopRef = useRef(0);
  const fimLeituraRef = useRef(false);
  const winRef = useRef(onWin);
  const fimRef = useRef(false);
  const vivoRef = useRef(true);
  const ondaRef = useRef(null);

  freqRef.current = freq;
  estadoRef.current = estado;
  ligadoRef.current = ligado;
  volumeRef.current = volume;
  winRef.current = onWin;

  const setEst = (novo) => {
    estadoRef.current = novo;
    setEstado(novo);
  };

  const vazio = () => Array(PARES).fill("");

  const retrato = () => {
    const c = capturaRef.current;
    return c.ok.map((ok, i) => (ok ? "ok" : c.d[i] || c.l[i] ? "parcial" : ""));
  };

  const cancelarTransmissao = () => {
    const t = transmissaoRef.current;
    t.id += 1;
    t.timers.forEach(clearTimeout);
    t.timers = [];
  };

  const pararFontes = () => {
    const t = transmissaoRef.current;
    t.fontes.forEach((fonte) => {
      try { fonte.stop(); } catch { /* já parada */ }
    });
    t.fontes = [];
  };

  const pararTudo = () => {
    cancelarTransmissao();
    pararFontes();
  };

  const desligar = () => {
    pararTudo();
    const nos = nosRef.current;
    const ctx = ctxRef.current;
    if (ctx && nos) {
      try {
        nos.master.gain.cancelScheduledValues(ctx.currentTime);
        nos.master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
        setTimeout(() => {
          try {
            nos.ruido.stop();
            nos.estalo.stop();
            nos.hum.stop();
            nos.tom.stop();
          } catch { /* já parados */ }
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
    capturaRef.current = {
      d: Array(PARES).fill(false),
      l: Array(PARES).fill(false),
      ok: Array(PARES).fill(false),
    };
    loopRef.current = 0;
    fimLeituraRef.current = false;
    setLigado(false);
    setCarregando(false);
    setDentro(false);
    setForca(0);
    setSel([]);
    setJanelas(vazio());
    setVolta(0);
    setErro("");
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

  // Helper só de desenvolvimento para o laboratório/E2E.
  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === "undefined") return undefined;
    window.__ramSintonia = {
      alvo: () => alvoRef.current,
      seq: () => seq,
      estado: () => estadoRef.current,
      freq: () => freqRef.current,
      janelas: () => janelas,
      capturados: () => capturaRef.current.ok.filter(Boolean).length,
      parciais: () => retrato().filter((j) => j === "parcial").length,
      volta: () => loopRef.current,
      emBanda: () => Math.abs(freqRef.current - alvoRef.current) <= BANDA,
      sinal: () => nosRef.current?.gSinal.gain.value ?? 0,
      ctxState: () => ctxRef.current?.state ?? "sem-ctx",
      volume: () => nosRef.current?.gVolume.gain.value ?? volumeRef.current,
      rmsVoz: () => {
        const a = nosRef.current?.analisador;
        if (!a) return 0;
        const buf = new Float32Array(a.fftSize);
        a.getFloatTimeDomainData(buf);
        let soma = 0;
        for (let i = 0; i < buf.length; i += 1) soma += buf[i] * buf[i];
        return Math.sqrt(soma / buf.length);
      },
      sintonizar: () => setFreq(alvoRef.current),
    };
    return () => { delete window.__ramSintonia; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq, janelas]);

  async function ligar() {
    if (ctxRef.current) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      ctxRef.current = ctx;
      ctx.resume().catch(() => {});

      // Ruído branco largo: o chiado não é um assobio estreito.
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const dados = buf.getChannelData(0);
      for (let i = 0; i < dados.length; i += 1) dados[i] = Math.random() * 2 - 1;
      const ruido = ctx.createBufferSource();
      ruido.buffer = buf;
      ruido.loop = true;

      const banda = ctx.createBiquadFilter();
      banda.type = "bandpass";
      banda.Q.value = 0.75;

      const gRuido = ctx.createGain();
      gRuido.gain.value = 0.06;

      // Estalo: impulsos esparsos, o "sujeira" do receptor.
      const bufEstalo = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const dadosEstalo = bufEstalo.getChannelData(0);
      for (let i = 0; i < dadosEstalo.length; i += 1) {
        dadosEstalo[i] = Math.random() < 0.0012 ? Math.random() * 2 - 1 : 0;
      }
      const estalo = ctx.createBufferSource();
      estalo.buffer = bufEstalo;
      estalo.loop = true;
      const hpEstalo = ctx.createBiquadFilter();
      hpEstalo.type = "highpass";
      hpEstalo.frequency.value = 900;
      const gEstalo = ctx.createGain();
      gEstalo.gain.value = 0.05;

      // Hum de rede (60 Hz) + harmônicos: a "terra" do rádio velho.
      const hum = ctx.createOscillator();
      hum.type = "sawtooth";
      hum.frequency.value = 60;
      const lpHum = ctx.createBiquadFilter();
      lpHum.type = "lowpass";
      lpHum.frequency.value = 220;
      const gHum = ctx.createGain();
      gHum.gain.value = 0.012;

      const tom = ctx.createOscillator();
      tom.type = "sine";
      tom.frequency.value = 620;
      const gTom = ctx.createGain();
      gTom.gain.value = 0;

      // Voz: baixa, filtrada e levemente distorcida — ela não chega limpa.
      const voz = ctx.createGain();
      voz.gain.value = 0.55;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 320;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2800;
      const shaper = ctx.createWaveShaper();
      const curva = new Float32Array(1024);
      for (let i = 0; i < curva.length; i += 1) {
        const x = (i * 2) / curva.length - 1;
        curva[i] = Math.tanh(x * 1.8) / Math.tanh(1.8);
      }
      shaper.curve = curva;
      shaper.oversample = "2x";

      // O sinal da voz só chega ao master quando o dial está em faixa:
      // a estação toca sempre, sintonizar é que a torna audível.
      const gSinal = ctx.createGain();
      gSinal.gain.value = 0;

      // Medidor do barramento de voz (só para o E2E provar a audibilidade).
      const analisador = ctx.createAnalyser();
      analisador.fftSize = 2048;

      const master = ctx.createGain();
      master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.knee.value = 18;
      comp.ratio.value = 5;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;

      // Volume do jogador: depois do compressor, para o slider ser o volume
      // de saída e não mexer no equilíbrio chiado/voz.
      const gVolume = ctx.createGain();
      gVolume.gain.value = volumeRef.current;

      ruido.connect(banda).connect(gRuido).connect(master);
      estalo.connect(hpEstalo).connect(gEstalo).connect(master);
      hum.connect(lpHum).connect(gHum).connect(master);
      tom.connect(gTom).connect(master);
      voz.connect(hp).connect(lp).connect(shaper).connect(gSinal);
      gSinal.connect(analisador);
      gSinal.connect(master);
      master.connect(comp).connect(gVolume).connect(ctx.destination);
      ruido.start();
      estalo.start();
      hum.start();
      tom.start();
      master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.35);

      nosRef.current = { ruido, banda, gRuido, estalo, gEstalo, hum, gHum, tom, gTom, voz, gSinal, analisador, gVolume, master };
      capturaRef.current = {
        d: Array(PARES).fill(false),
        l: Array(PARES).fill(false),
        ok: Array(PARES).fill(false),
      };
      fimLeituraRef.current = false;
      setLigado(true);
      setEst("lendo");
      setErro("");
      setSel([]);
      setJanelas(vazio());
      setVolta(1);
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
      iniciarTransmissao();
    } catch {
      if (!vivoRef.current) return;
      desligar();
      setErro("as amostras de voz não carregaram — recarregue a página e ligue de novo.");
    }
  }

  /** Salta a portadora: 3–10 MHz, refletindo nas bordas. */
  const saltarAlvo = () => {
    if (FIXO_DEV) return;
    const atual = alvoRef.current;
    const passo = (SALTO_MIN + Math.random() * (SALTO_MAX - SALTO_MIN)) *
      (Math.random() < 0.5 ? -1 : 1);
    let novo = atual + passo;
    if (novo < FM_MIN || novo > FM_MAX) novo = atual - passo;
    alvoRef.current = Math.min(FM_MAX, Math.max(FM_MIN, Math.round(novo * 10) / 10));
  };

  const marcar = (i, tipo) => {
    const c = capturaRef.current;
    if (c.ok[i]) return;
    if (tipo === "d") c.d[i] = true;
    else c.l[i] = true;

    if (c.d[i] && c.l[i]) {
      c.ok[i] = true;
      setJanelas(retrato());
      if (c.ok.every(Boolean)) finalizar();
    } else {
      setJanelas(retrato());
    }
  };

  const finalizar = () => {
    if (!vivoRef.current || fimLeituraRef.current || estadoRef.current !== "lendo") return;
    fimLeituraRef.current = true;
    cancelarTransmissao();
    const ctx = ctxRef.current;
    const nos = nosRef.current;
    setTimeout(() => {
      if (!vivoRef.current) return;
      if (ctx && nos) {
        try {
          nos.master.gain.cancelScheduledValues(ctx.currentTime);
          nos.master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
        } catch { /* contexto morto */ }
      }
      setEst("codigo");
      setDentro(false);
      setTimeout(() => { if (vivoRef.current) pararFontes(); }, 550);
    }, 420);
  };

  /**
   * Agenda uma volta da transmissão. A voz de cada caractere é SEMPRE
   * disparada; a captura só acontece se o dial estiver em faixa no momento
   * da checagem. Se um par ficar incompleto, a volta seguinte o repete.
   */
  const programarVolta = (indice) => {
    const ctx = ctxRef.current;
    const nos = nosRef.current;
    const vozes = vozesRef.current;
    if (!ctx || !nos || !vozes) return;

    const id = transmissaoRef.current.id;
    loopRef.current = indice;
    setVolta(indice + 1);

    const agenda = (ms, fn) => {
      const t = setTimeout(() => {
        if (transmissaoRef.current.id !== id) return;
        fn();
      }, ms);
      transmissaoRef.current.timers.push(t);
    };

    const ouvir = (buffer, i, tipo) => {
      if (!buffer) return;
      const fonte = ctx.createBufferSource();
      fonte.buffer = buffer;
      fonte.connect(nos.voz);
      fonte.start();
      transmissaoRef.current.fontes.push(fonte);
      agenda(CHECAGEM_MS, () => {
        if (Math.abs(freqRef.current - alvoRef.current) <= BANDA) marcar(i, tipo);
      });
    };

    seq.forEach((par, i) => {
      const base = i * JANELA * 1000;
      if (i > 0 || indice > 0) agenda(base, saltarAlvo);
      const d = vozes.get(par[0]);
      const l = vozes.get(par[1]);
      agenda(base + INICIO_PAR * 1000, () => ouvir(d, i, "d"));
      agenda(base + FIM_PAR * 1000, () => ouvir(l, i, "l"));
    });

    agenda(LOOP * 1000, () => {
      if (transmissaoRef.current.id !== id) return;
      if (capturaRef.current.ok.every(Boolean)) return;
      programarVolta(indice + 1);
    });
  };

  const iniciarTransmissao = () => {
    pararTudo();
    transmissaoRef.current.id += 1;
    capturaRef.current = {
      d: Array(PARES).fill(false),
      l: Array(PARES).fill(false),
      ok: Array(PARES).fill(false),
    };
    fimLeituraRef.current = false;
    setJanelas(vazio());
    setSel([]);
    setErro("");
    setDentro(false);
    setEst("lendo");
    setVolta(1);
    programarVolta(0);
  };

  function ajustarVolume(novo) {
    const v = Math.min(1, Math.max(0, novo));
    volumeRef.current = v;
    setVolume(v);
    try { localStorage.setItem(VOLUME_CHAVE, String(v)); } catch { /* storage bloqueado */ }
    const ctx = ctxRef.current;
    const nos = nosRef.current;
    if (ctx && nos?.gVolume) {
      try { nos.gVolume.gain.setTargetAtTime(v, ctx.currentTime, 0.03); } catch { /* contexto morto */ }
    }
  }

  // Monitor de faixa + ganhos do rádio.
  useEffect(() => {
    if (!ligado) return undefined;
    const id = setInterval(() => {
      const ctx = ctxRef.current;
      const nos = nosRef.current;
      if (!ctx || !nos) return;

      const d = Math.abs(freqRef.current - alvoRef.current);
      const prox = Math.max(0, 1 - d / PROX_RANGE);
      const naBanda = d <= BANDA;
      const t = ctx.currentTime;

      setForca(Math.round(prox * 100));

      // Em faixa o chiado NÃO some: só baixa um pouco e a onda fica calma.
      nos.gRuido.gain.setTargetAtTime(
        naBanda ? 0.16 : 0.08 + 0.26 * prox ** 2,
        t,
        0.06
      );
      nos.banda.frequency.setTargetAtTime(600 + prox * 1800, t, 0.06);
      nos.gEstalo.gain.setTargetAtTime(naBanda ? 0.05 : 0.1, t, 0.08);
      nos.gHum.gain.setTargetAtTime(naBanda ? 0.008 : 0.018, t, 0.08);
      nos.gTom.gain.setTargetAtTime(naBanda ? 0.008 : 0, t, 0.05);
      // A estação toca sempre; em faixa é que ela fica audível.
      nos.gSinal.gain.setTargetAtTime(
        naBanda && estadoRef.current === "lendo" ? 0.95 : 0,
        t,
        0.05
      );

      if (naBanda !== naBandaRef.current) {
        naBandaRef.current = naBanda;
        setDentro(naBanda);
      }
    }, 110);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ligado]);

  // Deriva térmica leve: a caçada de 3 s já é o desafio principal.
  useEffect(() => {
    if (estado !== "lendo" || SEM_DERIVA_DEV) return undefined;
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
      const aceso = ligadoRef.current && estadoRef.current === "lendo";
      const emFase = aceso && d <= BANDA;
      const prox = Math.max(0, 1 - d / PROX_RANGE);
      const ciclos = emFase ? 1.4 : 5 + d * 0.35;
      const amp = aceso ? (emFase ? 28 : 4 + 10 * prox) : 0;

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

    pararTudo();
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

  const capturados = janelas.filter((j) => j === "ok").length;
  const parciais = janelas.filter((j) => j === "parcial").length;

  let leituraEstado = TEXTO[estado];
  if (carregando) leituraEstado = "sintonizando o canal…";
  else if (estado === "lendo") {
    leituraEstado = `transmissão contínua ${capturados}/${seq.length}${parciais ? ` · ${parciais} em curso` : ""} · volta ${volta}`;
  } else if (estado === "codigo") {
    leituraEstado = `leitura completa — ${capturados}/${seq.length} pares`;
  }

  const aceso = estado !== "repouso";
  const disponivel = estado === "lendo" || estado === "codigo";

  return (
    <Moldura
      fase={fase}
      dica="A estação não para: oito pares em sequência, em loop. Sintonizar só torna a voz audível — sair da faixa silencia, mas não reinicia nada. A portadora salta a cada 3 s. Em cada janela a voz lê um par; o que você ouvir inteiro fica preso no painel, em ordem. Faltando pares, a próxima volta os repete."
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
          <label className="radio__vol">
            <span>volume</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(volume * 100)}
              onChange={(evento) => ajustarVolume(Number(evento.target.value) / 100)}
              aria-label="Volume do receptor"
            />
            <b>{Math.round(volume * 100)}%</b>
          </label>
          <div
            className="escuta escuta--pares"
            role="img"
            aria-label={`pares capturados: ${capturados} de ${seq.length}; em curso: ${parciais}`}
          >
            {janelas.map((j, i) => (
              <i key={i} data-estado={j || "pendente"} />
            ))}
          </div>
        </div>
      </div>

      <div className="onda">
        <canvas ref={ondaRef} width={460} height={90} aria-hidden="true" />
        <span className="onda__tag" data-on={dentro && estado === "lendo"}>
          {estado === "lendo"
            ? dentro
              ? "em fase"
              : "fora de fase"
            : ligado
              ? "portadora em silêncio"
              : "portadora em repouso"}
        </span>
      </div>

      <div className="captura" role="list" aria-label="sequência capturada, em ordem">
        {seq.map((par, i) => {
          const st = janelas[i] || "pendente";
          return (
            <span className="captura__c" data-estado={st} role="listitem" key={par}>
              <b>{i + 1}</b>
              <em>{st === "ok" ? par : st === "parcial" ? "··" : "·"}</em>
            </span>
          );
        })}
      </div>

      {carregando ? <p className="inst__nota">carregando as amostras de voz…</p> : null}
      {erro ? <p className="inst__erro">{erro}</p> : null}
      {estado === "lendo" ? (
        <p className="inst__nota">
          {parciais
            ? `${parciais} par${parciais > 1 ? "es" : ""} com metade ouvida — a estação repete; o que já foi capturado fica.`
            : "a estação não para: sair da faixa silencia a voz, mas a leitura continua. o que já foi capturado fica."}
        </p>
      ) : null}
      {estado === "codigo" ? (
        <p className="inst__nota">a transmissão terminou. preencha o grid na ordem capturada.</p>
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
          <button className="btn btn--mini" type="submit" disabled={estado !== "codigo" || sel.length !== seq.length}>
            registrar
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
          use fone: o chiado continua alto em cima da portadora; a voz é baixa e rasgada.
        </p>
      )}
    </Moldura>
  );
}
