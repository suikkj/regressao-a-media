import { useEffect, useRef, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · INTERFERÊNCIA
 *
 * Duas ondas de mesma frequência. A soma só se anula quando a amplitude do
 * ajuste iguala a da referência e a fase fica oposta (180°). A referência
 * deriva devagar, então não basta acertar: é preciso segurar o cancelamento
 * por 1,2 s.
 */

const TOL_AMP = 0.06;
const TOL_SOMA = 0.14;
const HOLD_MS = 1200;
const DERIVA_GRAUS = 0.3; // por 100 ms

const DICA =
  "A soma das duas ondas só desaparece quando a amplitude é igual e a fase " +
  "está oposta. A referência deriva devagar: encontre o cancelamento e segure.";

export default function Interferencia({ fase, onWin }) {
  const [amp, setAmp] = useState(0.55);
  const [faseAjuste, setFaseAjuste] = useState(70);
  const [faseRef, setFaseRef] = useState(0);
  const [progresso, setProgresso] = useState(0);
  const [dentro, setDentro] = useState(false);
  const venceu = useVitoria(onWin);
  const canvasRef = useRef(null);
  const dentroRef = useRef(0);

  // Diferença de fase no intervalo −180..180.
  const delta = ((faseAjuste - faseRef + 540) % 360) - 180;
  const rad = (delta * Math.PI) / 180;
  const soma = Math.sqrt(1 + amp * amp + 2 * amp * Math.cos(rad));
  const bom = Math.abs(amp - 1) <= TOL_AMP && soma <= TOL_SOMA;

  // Deriva térmica da referência.
  useEffect(() => {
    const id = setInterval(() => {
      setFaseRef((f) => (f + DERIVA_GRAUS) % 360);
    }, 100);
    return () => clearInterval(id);
  }, []);

  // Exige permanência: encostar no ponto doce não fecha a verificação.
  useEffect(() => {
    if (!bom) {
      dentroRef.current = 0;
      setDentro(false);
      setProgresso(0);
      return undefined;
    }
    if (!dentroRef.current) {
      dentroRef.current = performance.now();
      setDentro(true);
    }
    const id = setInterval(() => {
      const dur = performance.now() - dentroRef.current;
      setProgresso(Math.min(1, dur / HOLD_MS));
      if (dur >= HOLD_MS) {
        clearInterval(id);
        venceu();
      }
    }, 80);
    return () => clearInterval(id);
  }, [bom, venceu]);

  // Desenho das três ondas: referência, ajuste e soma.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    const w = c.width;
    const h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0a0c0a";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(237, 234, 227, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const desenhar = (cor, ampOnda, faseOnda, largura, escala = 1) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const ang = (x / w) * Math.PI * 4 + (faseOnda * Math.PI) / 180;
        const y = h / 2 + Math.sin(ang) * ampOnda * (h * 0.34) * escala;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = cor;
      ctx.lineWidth = largura;
      ctx.stroke();
    };

    desenhar("rgba(237, 234, 227, 0.52)", 1, faseRef, 1.4);
    desenhar("#d9a54a", amp, faseAjuste, 1.6, 0.65);
    desenhar(
      bom ? "#edeae3" : "#c0553c",
      Math.min(1, soma / 2),
      faseRef,
      2,
      1
    );

    ctx.font = "10px 'IBM Plex Mono', monospace";
    ctx.fillStyle = "rgba(237, 234, 227, 0.6)";
    ctx.fillText("referência", 8, 14);
    ctx.fillStyle = "#d9a54a";
    ctx.fillText("ajuste", 8, 28);
    ctx.fillStyle = bom ? "#edeae3" : "#c0553c";
    ctx.fillText("soma", 8, 42);
  }, [amp, faseAjuste, faseRef, soma, bom]);

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--interferencia">
        <div className="vf__onda">
          <canvas ref={canvasRef} width={560} height={130} aria-hidden="true" />
        </div>

        <div className="vf__controles">
          <label className="vf__slider">
            <span>
              amplitude do ajuste <b className="mono">{amp.toFixed(2)}</b>
            </span>
            <input
              type="range"
              min="0.2"
              max="1.2"
              step="0.01"
              value={amp}
              onChange={(e) => setAmp(Number(e.target.value))}
            />
          </label>

          <label className="vf__slider">
            <span>
              fase do ajuste <b className="mono">{faseAjuste}°</b>
            </span>
            <input
              type="range"
              min="0"
              max="359"
              step="1"
              value={faseAjuste}
              onChange={(e) => setFaseAjuste(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="vf__medidor">
          <span className="label">soma</span>
          <span className="vf__barra">
            <i
              style={{ width: `${Math.min(100, (soma / 2) * 100)}%` }}
              data-ok={bom ? "1" : "0"}
            />
          </span>
          <b className="mono" data-ok={bom ? "1" : "0"}>
            {soma.toFixed(2)}
          </b>
        </div>

        <div className="vf__medidor">
          <span className="label">permanência</span>
          <span className="vf__barra">
            <i style={{ width: `${progresso * 100}%` }} data-ok="1" />
          </span>
          <b className="mono">{Math.round(progresso * 100)}%</b>
        </div>

        <div className="vf__rodape">
          <span>
            referência: fase <b className="mono">{Math.round(faseRef)}°</b> · amplitude{" "}
            <b className="mono">1.00</b>
          </span>
          <span className="inst__nota" data-ok={dentro ? "1" : "0"}>
            {bom ? "cancelando — mantenha" : "procure a fase oposta e a mesma amplitude"}
          </span>
        </div>
      </div>

      {progresso >= 1 ? ok("interferência destrutiva — soma anulada") : null}
    </Moldura>
  );
}
