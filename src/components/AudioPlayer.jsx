import { useId, useRef, useState } from "react";
import { formatarTempo } from "../lib/tempo.js";

/**
 * Player dos áudios do arquivo.
 *
 * O controle nativo do navegador continua ali, mas o ponto de entrada fica
 * explícito: o jogador escolhe em que segundo o áudio deve estar e essa posição
 * é lembrada por arquivo. Ao reabrir o pacote, o áudio não volta ao zero.
 */

const chavePosicao = (src) => `ram.audio.pos.${src}`;

function lerPosicao(src) {
  try {
    const n = Number(localStorage.getItem(chavePosicao(src)));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function salvarPosicao(src, valor) {
  try {
    localStorage.setItem(chavePosicao(src), String(valor));
  } catch {
    /* modo privado */
  }
}

export default function AudioPlayer({ src, rotulo = "áudio" }) {
  const id = useId();
  const audioRef = useRef(null);
  const aplicouRef = useRef(false);
  const [duracao, setDuracao] = useState(0);
  const [inicio, setInicio] = useState(() => lerPosicao(src));

  function preparar() {
    const audio = audioRef.current;
    if (!audio) return;
    const d = Number.isFinite(audio.duration) ? audio.duration : 0;
    if (!d) return;
    setDuracao(d);
    if (aplicouRef.current) return;
    aplicouRef.current = true;
    const salvo = Math.min(lerPosicao(src), Math.max(0, d - 0.05));
    setInicio(salvo);
    if (salvo > 0) {
      try {
        audio.currentTime = salvo;
      } catch {
        /* metadata ainda não aceita seek */
      }
    }
  }

  function escolher(evento) {
    const valor = Math.max(0, Math.min(Number(evento.target.value) || 0, duracao || 0));
    setInicio(valor);
    salvarPosicao(src, valor);
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.currentTime = valor;
      } catch {
        /* sem metadata */
      }
    }
  }

  const max = duracao > 0 ? duracao : 0;
  const valor = Math.min(inicio, max || inicio);

  return (
    <div className="audio-player" data-audio={rotulo}>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        className="artifact__audio"
        controls
        preload="metadata"
        src={src}
        onLoadedMetadata={preparar}
        onDurationChange={preparar}
        onSeeked={() => {
          const audio = audioRef.current;
          if (!audio) return;
          const t = audio.currentTime;
          setInicio(t);
          salvarPosicao(src, t);
        }}
      >
        Seu navegador não toca áudio.
      </audio>

      <label className="audio-seek" htmlFor={`${id}-inicio`}>
        <span className="label">iniciar em</span>
        <input
          id={`${id}-inicio`}
          type="range"
          min="0"
          max={max}
          step="0.01"
          value={valor}
          onChange={escolher}
          disabled={!max}
          aria-label={`iniciar ${rotulo} em`}
        />
        <output htmlFor={`${id}-inicio`}>{formatarTempo(valor)}</output>
      </label>
    </div>
  );
}
