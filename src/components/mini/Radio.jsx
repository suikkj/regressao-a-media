import { useCallback, useEffect, useRef, useState } from "react";
import { marcarAntena } from "../../lib/antena.js";

/**
 * RÁDIO — receptor analógico do abrigo.
 *
 * Web Audio de verdade: ruído branco em loop passando por um filtro
 * bandpass cuja frequência central acompanha o dial. Perto da portadora,
 * o ruído afina e um tom emerge. Na frequência exata, a transmissão abre.
 */

const MIN = 500;
const MAX = 1600;
const ALVO = 1313;
const TOLERANCIA = 3.5;

const TRANSMISSAO = [
  "— ...acho que ainda dá tempo de te ouvir.",
  "Não é um sonho limpo, Kali. Tem uma versão desse corredor que se repete, e ela está ficando mais grossa a cada volta.",
  "Escuta o que volta. Três tons, dois iguais. O que sobra é a medida.",
  "Portadora 1313. O resto é ruído que aprendeu a falar.",
];

export default function Radio({ aoConcluir }) {
  const [ligado, setLigado] = useState(false);
  const [freq, setFreq] = useState(742);
  const [forca, setForca] = useState(0);
  const [travado, setTravado] = useState(false);
  const [revelado, setRevelado] = useState(false);
  const [erro, setErro] = useState("");

  const ctxRef = useRef(null);
  const nosRef = useRef(null);
  const travadoRef = useRef(false);
  const freqRef = useRef(freq);
  freqRef.current = freq;

  const desligar = useCallback(() => {
    const nos = nosRef.current;
    if (nos) {
      try {
        nos.ganho.gain.linearRampToValueAtTime(0, ctxRef.current.currentTime + 0.12);
        nos.osc.stop(ctxRef.current.currentTime + 0.2);
        nos.noise.stop(ctxRef.current.currentTime + 0.2);
      } catch {
        /* já parado */
      }
      nosRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setLigado(false);
    setForca(0);
  }, []);

  useEffect(() => () => desligar(), [desligar]);

  const ligar = async () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error("sem AudioContext");
      const ctx = new Ctx();
      ctxRef.current = ctx;

      // ruído branco em loop
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const dados = buf.getChannelData(0);
      for (let i = 0; i < dados.length; i += 1) dados[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;

      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 14;

      const ganhoNoise = ctx.createGain();
      ganhoNoise.gain.value = 0.16;

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 220;
      const ganhoOsc = ctx.createGain();
      ganhoOsc.gain.value = 0;

      const master = ctx.createGain();
      master.gain.value = 0;

      noise.connect(band).connect(ganhoNoise).connect(master);
      osc.connect(ganhoOsc).connect(master);
      master.connect(ctx.destination);

      noise.start();
      osc.start();
      master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.6);

      nosRef.current = { noise, band, ganhoOsc, master, osc };
      setLigado(true);
      setErro("");
    } catch {
      setErro("O receptor não respondeu. O navegador bloqueou o áudio.");
    }
  };

  // sintonia em tempo real
  useEffect(() => {
    const nos = nosRef.current;
    if (!nos || !ctxRef.current) return;
    const d = Math.abs(freq - ALVO);
    const prox = Math.max(0, 1 - d / 260);
    const encaixe = Math.max(0, 1 - d / TOLERANCIA);

    nos.band.frequency.setTargetAtTime(420 + ((freq - MIN) / (MAX - MIN)) * 2300, ctxRef.current.currentTime, 0.04);
    nos.ganhoOsc.gain.setTargetAtTime(encaixe * 0.09, ctxRef.current.currentTime, 0.08);
    setForca(Math.round(prox * 100));

    if (d <= TOLERANCIA && !travadoRef.current) {
      travadoRef.current = true;
      setTravado(true);
      setRevelado(true);
      marcarAntena("radio");
      aoConcluir?.("radio");
    }
    if (d > TOLERANCIA * 2 && travadoRef.current) {
      travadoRef.current = false;
      setTravado(false);
    }
  }, [freq, aoConcluir]);

  return (
    <div className="inst">
      <header className="inst__head">
        <span className="inst__id">REC-04 / banda larga</span>
        <h3 className="inst__title">Receptor</h3>
        <p className="inst__desc">
          O aparelho do abrigo ainda tem energia. Varra a banda até o ruído parar de
          mentir.
        </p>
      </header>

      <div className="radio">
        <div className="radio__dial">
          <div className="radio__num">
            {freq.toFixed(1).padStart(6, "0")}
            <span>kHz</span>
          </div>
          <div className="radio__sig" aria-hidden="true">
            <i style={{ width: `${forca}%` }} data-quente={forca > 70} />
          </div>
          <div className="radio__scale">
            <span>{MIN}</span>
            <span>{Math.round((MIN + MAX) / 2)}</span>
            <span>{MAX}</span>
          </div>
          <input
            className="radio__range"
            type="range"
            min={MIN}
            max={MAX}
            step={0.5}
            value={freq}
            disabled={!ligado}
            onChange={(e) => setFreq(Number(e.target.value))}
            aria-label="Frequência do receptor, em quilohertz"
          />
        </div>

        <div className="radio__lado">
          {!ligado ? (
            <button className="btn btn--ghost" type="button" onClick={ligar}>
              Ligar receptor
            </button>
          ) : (
            <button className="btn btn--ghost" type="button" onClick={desligar}>
              Desligar
            </button>
          )}
          <p className="radio__estado" data-on={travado}>
            {travado ? "PORTADORA ADQUIRIDA" : ligado ? "varrendo…" : "receptor em repouso"}
          </p>
        </div>
      </div>

      {erro ? <p className="inst__erro">{erro}</p> : null}

      {revelado ? (
        <div className="transmissao">
          <span className="transmissao__tag">TRANSCRIÇÃO · CANAL 13</span>
          {TRANSMISSAO.map((l, i) => (
            <p key={i} style={{ animationDelay: `${i * 0.45}s` }}>
              {l}
            </p>
          ))}
          <p className="transmissao__fim">— fim da faixa —</p>
        </div>
      ) : (
        <p className="inst__nota">
          Dica de uso: use as setas do teclado para varrer em passos finos. A barra
          acima só fica dourada perto da portadora.
        </p>
      )}
    </div>
  );
}
