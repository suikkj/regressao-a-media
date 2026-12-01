import { useEffect, useState } from "react";

/**
 * QUEBRA-CABEÇA 12×12 — o organizador do RAM-006.
 *
 * A fotografia do RAM-006 é fatiada em 12×12 (144 peças). A grade vem de
 * `a.organizer`; o jogador troca duas peças por vez (clique, clique). As peças
 * pretas são todas iguais, então o índice de vitória só considera as peças que
 * têm texto: quando cada uma volta ao lugar, o recado fica legível e o jogador
 * pode responder.
 */

function embaralhar(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function QuebraCabeca({ a }) {
  const grid = a.organizer ?? a.grid ?? 24;
  const total = grid * grid;
  const [ordem, setOrdem] = useState([]);
  const [sel, setSel] = useState(null);
  const [especiais, setEspeciais] = useState(() => new Set());
  const [carregado, setCarregado] = useState(false);
  const [resolvido, setResolvido] = useState(false);
  const [passos, setPassos] = useState(0);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let vivo = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!vivo) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const lw = img.width / grid;
        const lh = img.height / grid;
        const esp = [];
        for (let i = 0; i < total; i += 1) {
          const x = Math.floor((i % grid) * lw);
          const y = Math.floor(Math.floor(i / grid) * lh);
          const w = Math.min(Math.ceil(lw), img.width - x);
          const h = Math.min(Math.ceil(lh), img.height - y);
          const dados = ctx.getImageData(x, y, w, h).data;
          let claro = false;
          for (let p = 0; p < dados.length; p += 4) {
            if (dados[p] > 40 || dados[p + 1] > 40 || dados[p + 2] > 40) {
              claro = true;
              break;
            }
          }
          if (claro) esp.push(i);
        }
        setEspeciais(new Set(esp));
        setOrdem(embaralhar(total));
        setCarregado(true);
      } catch {
        setErro("não foi possível ler a fotografia.");
      }
    };
    img.onerror = () => {
      if (vivo) setErro("a fotografia não carregou.");
    };
    img.src = a.src;
    return () => {
      vivo = false;
    };
  }, [a.src, grid, total]);

  const acertos = [...especiais].filter((k) => ordem[k] === k).length;

  function clicar(i) {
    if (resolvido || !carregado) return;
    if (sel === null) {
      setSel(i);
      return;
    }
    if (sel === i) {
      setSel(null);
      return;
    }
    const nova = [...ordem];
    [nova[sel], nova[i]] = [nova[i], nova[sel]];
    setOrdem(nova);
    setSel(null);
    setPassos((n) => n + 1);
    if ([...especiais].every((k) => nova[k] === k)) setResolvido(true);
  }

  function embaralharTudo() {
    setOrdem(embaralhar(total));
    setResolvido(false);
    setPassos(0);
    setSel(null);
  }

  return (
    <div className="quebra artifact">
      <div className="artifact__bar">
        <span className="label">{a.label}</span>
        <span className="artifact__hint">
          {a.meta} · {carregado ? `${acertos}/${especiais.size} peças de texto` : "lendo"}
        </span>
      </div>

      {erro ? <p className="inst__erro">{erro}</p> : null}
      {!carregado && !erro ? <p className="inst__nota">carregando a fotografia…</p> : null}

      {carregado ? (
        <>
          <div
            className="quebra__grid"
            style={{ gridTemplateColumns: `repeat(${grid}, minmax(0, 1fr))` }}
            role="grid"
            aria-label={`quebra-cabeça ${grid} por ${grid}`}
          >
            {ordem.map((fatia, i) => (
              <button
                key={i}
                type="button"
                className="quebra__peca"
                data-sel={sel === i}
                disabled={resolvido}
                onClick={() => clicar(i)}
                aria-label={`peça ${i + 1}`}
                style={{
                  backgroundImage: `url(${a.src})`,
                  backgroundSize: `${grid * 100}% ${grid * 100}%`,
                  backgroundPosition: `${((fatia % grid) * 100) / (grid - 1)}% ${
                    (Math.floor(fatia / grid) * 100) / (grid - 1)
                  }%`,
                }}
              />
            ))}
          </div>

          <div className="quebra__acoes">
            <span className="inst__nota">
              {passos} troca{passos === 1 ? "" : "s"} · clique duas peças para trocar
            </span>
            <button
              className="btn btn--ghost btn--mini"
              type="button"
              onClick={embaralharTudo}
              disabled={resolvido}
            >
              embaralhar
            </button>
            {resolvido ? <span className="quebra__ok">imagem remontada</span> : null}
            {resolvido && a.download ? (
              <a
                className="btn btn--ghost btn--mini"
                href={a.download}
                download={a.downloadName || "RAM-015.ppm"}
              >
                baixar {a.downloadName || "RAM-015.ppm"}
              </a>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
