import { useMemo, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · PILHA DE PACOTES
 *
 * Cinco fragmentos de um mesmo pacote chegaram fora de ordem e perderam o
 * número de sequência. O texto é a única pista: o jogador sobe e desce as
 * peças até a mensagem fechar.
 */

const FRAGMENTOS = [
  "O PACOTE",
  "CHEGOU FORA",
  "DE ORDEM.",
  "REMONTE",
  "ANTES DE LER.",
];

const INICIAL = [2, 0, 4, 1, 3];
const CORRETO = [0, 1, 2, 3, 4];

const DICA =
  "Os números de sequência foram perdidos no transporte. Só o texto diz a " +
  "ordem. Use as setas para subir e descer os fragmentos até a mensagem fechar.";

export default function PilhaPacotes({ fase, onWin }) {
  const [ordem, setOrdem] = useState(INICIAL);
  const [erro, setErro] = useState("");
  const [montado, setMontado] = useState(false);
  const venceu = useVitoria(onWin);

  const previa = useMemo(() => ordem.map((i) => FRAGMENTOS[i]).join(" "), [ordem]);

  function mover(posicao, delta) {
    const destino = posicao + delta;
    if (destino < 0 || destino >= ordem.length) return;
    setErro("");
    setMontado(false);
    setOrdem((antes) => {
      const novo = [...antes];
      [novo[posicao], novo[destino]] = [novo[destino], novo[posicao]];
      return novo;
    });
  }

  function verificar() {
    if (ordem.every((v, i) => v === CORRETO[i])) {
      setErro("");
      setMontado(true);
      venceu();
    } else {
      setMontado(false);
      setErro("a mensagem ainda não fecha — releia da primeira à última linha.");
    }
  }

  function reiniciar() {
    setOrdem(INICIAL);
    setErro("");
    setMontado(false);
  }

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--pilha">
        <div className="vf__pacotes">
          {ordem.map((indice, posicao) => (
            <div className="vf__pacote vf__pacote--frag" key={indice}>
              <span className="vf__pacote-id mono">FRAG {String(indice + 1).padStart(2, "0")}</span>
              <span className="vf__frag">“{FRAGMENTOS[indice]}”</span>
              <span className="vf__frag-meta mono">seq: ?? · crc: —</span>
              <span className="vf__setas">
                <button
                  type="button"
                  className="btn btn--ghost btn--mini"
                  onClick={() => mover(posicao, -1)}
                  disabled={posicao === 0}
                  aria-label={`subir fragmento ${indice + 1}`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--mini"
                  onClick={() => mover(posicao, 1)}
                  disabled={posicao === ordem.length - 1}
                  aria-label={`descer fragmento ${indice + 1}`}
                >
                  ↓
                </button>
              </span>
            </div>
          ))}
        </div>

        <div className="vf__previa">
          <span className="label">mensagem remontada</span>
          <p className="mono">{previa}</p>
        </div>
      </div>

      <div className="vf__rodape">
        <span>
          fragmentos <b>{ordem.length}/5</b>
        </span>
        <span className="inst__nota">a ordem é a leitura, não o número do fragmento</span>
        <button className="btn btn--ghost btn--mini" type="button" onClick={reiniciar}>
          reiniciar
        </button>
        <button className="btn btn--mini" type="button" onClick={verificar}>
          montar
        </button>
      </div>

      {erro ? <p className="inst__erro">{erro}</p> : null}
      {montado ? ok("mensagem remontada — pacote íntegro") : null}
    </Moldura>
  );
}
