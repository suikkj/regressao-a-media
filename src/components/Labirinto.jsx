import { useEffect, useRef, useState } from "react";

/**
 * O jogo é estático e vive em `public/jogos/carlito-v2/`. Ele é uma experiência
 * companheira do Setor 04: o jogador atravessa seis salas, encontra as provas e
 * volta ao Arquivo. O jogo NÃO resolve os pacotes sozinho.
 */
export default function Labirinto({ onVoltar }) {
  const frameRef = useRef(null);
  const [completo, setCompleto] = useState(false);

  useEffect(() => {
    function receber(event) {
      if (!event.data || typeof event.data !== "object") return;
      if (event.data.tipo === "carlito:sair") onVoltar();
      if (event.data.tipo === "carlito:completo") setCompleto(true);
    }
    window.addEventListener("message", receber);
    return () => window.removeEventListener("message", receber);
  }, [onVoltar]);

  return (
    <div className="labirinto">
      <header className="labirinto__head">
        <div>
          <span className="label">setor 04 / registro de campo</span>
          <h2>O Arquivo de Carlito</h2>
          <p>
            Seis salas. Seis fechaduras. Ele não entra nas salas — mas aprendeu a esperar.
            Atravesse o Átrio, leia as fichas e volte ao Arquivo com a sequência final.
          </p>
        </div>
        <button type="button" className="labirinto__voltar" onClick={onVoltar}>
          ← voltar ao setor
        </button>
      </header>

      {completo && (
        <p className="labirinto__ok" role="status">
          Fim do Arquivo. A caixa de fitas estava aberta. Volte aos pacotes do Setor 04 e digite as respostas.
        </p>
      )}

      <div className="labirinto__frame">
        <iframe
          ref={frameRef}
          src="/jogos/carlito-v2/index.html"
          title="O Arquivo de Carlito — jogo do Setor 04"
          allow="autoplay; fullscreen; pointer-lock"
          onLoad={(e) => e.currentTarget.contentWindow?.focus()}
        />
      </div>

      <p className="labirinto__pe">
        WASD / setas para andar · Shift para correr · mouse ou botões para olhar · E examinar ·
        I inventário · J caderno · M mapa · Esc pausa. Salas são seguras; o Átrio não.
        O progresso fica neste navegador.
      </p>
    </div>
  );
}
