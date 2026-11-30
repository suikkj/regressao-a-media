import { useEffect, useRef, useState } from "react";
import { formatarTempo } from "../../lib/tempo.js";

/**
 * MORSE ÁUDIO — o "captura do canal" do RAM-002.
 *
 * Não existe arquivo: o sinal é sintetizado no navegador, então não há link de
 * download. O jogador ouve os bipes (ou grava com o celular) e decodifica.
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

function codificar(frase) {
  return semAcento(frase)
    .split(/\s+/)
    .map((palavra) =>
      [...palavra]
        .map((c) => MORSE[c] ?? "")
        .filter(Boolean)
        .join(" ")
    )
    .filter(Boolean)
    .join(" / ");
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

  const codigo = codificar(a.phrase);
  const seq = passos(codigo);
  const duracao = seq.reduce((soma, passo) => soma + passo.dur, 0);
  const inicioSeguro = Math.min(inicio, duracao);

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
          não há arquivo para baixar: o sinal é gerado no navegador.
        </span>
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
