import { useEffect, useRef, useState } from "react";

/**
 * O jogo é estático e vive em `public/jogos/carlito/`. Ele é uma experiência
 * companheira do Setor 04: o jogador encontra as seis provas e depois digita
 * os valores nos pacotes do arquivo. O jogo NÃO resolve os pacotes sozinho.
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
          <h2>O Labirinto de Carlito</h2>
          <p>
            Ande pelo labirinto, encontre as seis salas e registre as provas. Ele está lá dentro.
            O jogo não preenche os pacotes por você — anote as respostas e volte ao arquivo.
          </p>
        </div>
        <button type="button" className="labirinto__voltar" onClick={onVoltar}>
          ← voltar ao setor
        </button>
      </header>

      {completo && (
        <p className="labirinto__ok" role="status">
          Seis provas registradas. Volte aos pacotes do Setor 04 e digite os valores encontrados.
        </p>
      )}

      <div className="labirinto__frame">
        <iframe
          ref={frameRef}
          src="/jogos/carlito/index.html"
          title="O Labirinto de Carlito — jogo do Setor 04"
          allow="autoplay; fullscreen; pointer-lock"
          onLoad={(e) => e.currentTarget.contentWindow?.focus()}
        />
      </div>

      <p className="labirinto__pe">
        WASD / setas para andar · mouse ou botões para olhar · F lanterna · E para examinar · M para o mapa.
        Se o áudio não começar, clique em MÚSICA ou dentro do jogo. O progresso fica neste navegador.
      </p>
    </div>
  );
}
