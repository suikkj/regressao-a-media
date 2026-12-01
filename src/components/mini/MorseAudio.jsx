import { useEffect, useRef, useState } from "react";
import { formatarTempo } from "../../lib/tempo.js";

/**
 * MORSE ÁUDIO — o "captura do canal" do RAM-002.
 *
 * O sinal é sintetizado no navegador, mas agora também é materializado em WAV
 * para poder ser baixado, como os demais áudios do arquivo.
 */

const MORSE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..", "0": "-----", "1": ".----", "2": "..---", "3": "...--",
  "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
};

const UNIDADE = 0.075; // 75 ms por ponto
const FREQ = 620;

function semAcento(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

function codificar(frase, inverter = false) {
  const codigo = semAcento(frase)
    .split(/\s+/)
    .map((palavra) =>
      [...palavra]
        .map((c) => MORSE[c] ?? "")
        .filter(Boolean)
        .join(" ")
    )
    .filter(Boolean)
    .join(" / ");
  return inverter
    ? codigo.replace(/[.-]/g, (sinal) => (sinal === "." ? "-" : "."))
    : codigo;
}

function passos(codigo) {
  const seq = [];
  const palavras = codigo.split(" / ");
  palavras.forEach((palavra, wi) => {
    const letras = palavra.split(" ");
    letras.forEach((letra, li) => {
      [...letra].forEach((sinal, si) => {
        const dur = (sinal === "-" ? 3 : 1) * UNIDADE;
        seq.push({ som: true, dur });
        if (si < letra.length - 1) seq.push({ som: false, dur: UNIDADE });
      });
      if (li < letras.length - 1) seq.push({ som: false, dur: 3 * UNIDADE });
    });
    if (wi < palavras.length - 1) seq.push({ som: false, dur: 7 * UNIDADE });
  });
  return seq;
}

/** Materializa a sequência em um WAV PCM 16-bit mono para download. */
function criarWav(seq, freq = FREQ, taxa = 44100) {
  if (typeof URL === "undefined" || typeof Blob === "undefined") return "";
  const total = seq.reduce((soma, passo) => soma + passo.dur, 0);
  const amostras = Math.ceil(total * taxa);
  const pcm = new Int16Array(amostras);
  let pos = 0;
  for (const passo of seq) {
    const n = Math.round(passo.dur * taxa);
    if (passo.som) {
      for (let i = 0; i < n && pos + i < amostras; i += 1) {
        const fade = Math.min(1, i / (0.006 * taxa), (n - i) / (0.006 * taxa));
        pcm[pos + i] = Math.round(
          Math.sin((2 * Math.PI * freq * i) / taxa) * fade * 0.18 * 32767
        );
      }
    }
    pos += n;
    if (pos >= amostras) break;
  }

  const buffer = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(buffer);
  const texto = (offset, valor) => {
    for (let i = 0; i < valor.length; i += 1) view.setUint8(offset + i, valor.charCodeAt(i));
  };

  texto(0, "RIFF");
  view.setUint32(4, 36 + pcm.length * 2, true);
  texto(8, "WAVE");
  texto(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, taxa, true);
  view.setUint32(28, taxa * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  texto(36, "data");
  view.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i += 1) view.setInt16(44 + i * 2, pcm[i], true);

  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

export default function MorseAudio({ a }) {
  const chaveInicio = `ram.audio.pos.morse.${a.label}`;
  const [tocando, setTocando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [inicio, setInicio] = useState(() => {
    try {
      const n = Number(localStorage.getItem(chaveInicio));
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  });
  const ctxRef = useRef(null);
  const timerRef = useRef([]);
  const relogioRef = useRef(0);
  const duracaoRef = useRef(0);

  const codigo = codificar(a.phrase, a.inverter);
  const seq = passos(codigo);
  const duracao = seq.reduce((soma, passo) => soma + passo.dur, 0);
  const inicioSeguro = Math.min(inicio, duracao);
  const [download, setDownload] = useState("");

  useEffect(() => {
    const url = criarWav(seq, FREQ);
    setDownload(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
    // a sequência é derivada da frase; refazer o WAV quando ela muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.phrase, a.inverter]);

  const nomeDownload = `sinal-${semAcento(a.label || "captura")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "captura"}.wav`;

  function parar() {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];
    if (relogioRef.current) {
      clearInterval(relogioRef.current);
      relogioRef.current = 0;
    }
    const ctx = ctxRef.current;
    ctxRef.current = null;
    if (ctx) {
      try {
        ctx.close().catch(() => {});
      } catch {
        /* já fechado */
      }
    }
    setTocando(false);
    setProgresso(0);
  }

  useEffect(() => () => parar(), []); // eslint-disable-line react-hooks/exhaustive-deps

  function tocar() {
    if (tocando) {
      parar();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    ctxRef.current = ctx;
    ctx.resume().catch(() => {});

    const master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);

    const inicioCtx = ctx.currentTime + 0.08;
    const offset = Math.min(inicioSeguro, Math.max(0, duracao - 0.05));
    let at = 0;
    for (const passo of seq) {
      const fimPasso = at + passo.dur;
      if (fimPasso <= offset) {
        at = fimPasso;
        continue;
      }
      if (passo.som) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = FREQ;
        const t0 = inicioCtx + Math.max(0, at - offset);
        const t1 = inicioCtx + (fimPasso - offset);
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(1, t0 + 0.006);
        g.gain.setValueAtTime(1, Math.max(t0 + 0.007, t1 - 0.006));
        g.gain.linearRampToValueAtTime(0, t1);
        osc.connect(g).connect(master);
        osc.start(t0);
        osc.stop(t1 + 0.02);
      }
      at = fimPasso;
    }
    duracaoRef.current = at;
    const restante = Math.max(0, duracao - offset);
    setTocando(true);
    setProgresso(0);
    const t0 = performance.now();
    relogioRef.current = setInterval(() => {
      const pct = restante > 0
        ? Math.min(100, ((performance.now() - t0) / (restante * 1000)) * 100)
        : 100;
      setProgresso(pct);
      if (pct >= 100) {
        clearInterval(relogioRef.current);
        relogioRef.current = 0;
        setTocando(false);
      }
    }, 100);
  }

  function escolherInicio(evento) {
    const valor = Math.max(0, Math.min(Number(evento.target.value) || 0, duracao));
    parar();
    setInicio(valor);
    try {
      localStorage.setItem(chaveInicio, String(valor));
    } catch {
      /* modo privado */
    }
  }

  return (
    <div className="artifact">
      <div className="artifact__bar">
        <span className="label">{a.label}</span>
        <span className="artifact__hint">{a.meta}</span>
      </div>

      <div className="morse">
        <button className="btn btn--ghost btn--mini" type="button" onClick={tocar}>
          {tocando ? "parar" : "ouvir"}
        </button>
        <span className="morse__nota">
          o sinal é gerado no navegador; baixe o WAV abaixo.
        </span>
        {download ? (
          <a
            className="artifact__dl morse__down"
            href={download}
            download={nomeDownload}
          >
            baixar WAV
          </a>
        ) : null}
        <div className="morse__barra" aria-hidden="true">
          <i style={{ width: `${progresso}%` }} />
        </div>
        <label className="audio-seek morse__seek">
          <span className="label">iniciar em</span>
          <input
            type="range"
            min="0"
            max={duracao}
            step="0.01"
            value={inicioSeguro}
            onChange={escolherInicio}
            disabled={!duracao}
            aria-label="iniciar o sinal em"
          />
          <output>{formatarTempo(inicioSeguro)}</output>
        </label>
      </div>
    </div>
  );
}
