import { useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · COMPILADOR CEGO
 *
 * Quatro operações, uma ordem. O jogador monta o pipeline e compila; só a
 * saída final aparece — não há valores intermediários. O alvo é 0x9E e a
 * ordem correta é única: XOR 0x2A → ROL 1 → ADD 0x13 → SWAP.
 */

const ENTRADA = 0x41;
const ALVO = 0x9e;

const OPS = [
  { id: "XOR", nome: "XOR 0x2A", f: (b) => b ^ 0x2a },
  { id: "ADD", nome: "ADD 0x13", f: (b) => (b + 0x13) & 0xff },
  { id: "ROL", nome: "ROL 1", f: (b) => ((b << 1) | (b >> 7)) & 0xff },
  { id: "SWAP", nome: "SWAP nibbles", f: (b) => ((b << 4) | (b >> 4)) & 0xff },
];

const DICA =
  "A saída é cega: só o resultado final aparece. A ordem importa — ROL e SWAP " +
  "não comutam com ADD/XOR. Monte as quatro operações e compile.";

const bin = (n) => n.toString(2).padStart(8, "0").replace(/(.{4})(?=.)/g, "$1 ");
const hex = (n) => n.toString(16).padStart(2, "0").toUpperCase();

export default function CompiladorCego({ fase, onWin }) {
  const [ordem, setOrdem] = useState([]);
  const [saida, setSaida] = useState(null);
  const [erro, setErro] = useState("");
  const venceu = useVitoria(onWin);

  const disponiveis = OPS.filter((o) => !ordem.includes(o.id));

  function adicionar(id) {
    if (ordem.length >= 4) return;
    setOrdem((antes) => [...antes, id]);
    setSaida(null);
    setErro("");
  }

  function remover(indice) {
    setOrdem((antes) => antes.filter((_, i) => i !== indice));
    setSaida(null);
    setErro("");
  }

  function compilar() {
    if (ordem.length < 4) {
      setErro(`faltam ${4 - ordem.length} operação(ões) no pipeline.`);
      return;
    }
    let b = ENTRADA;
    for (const id of ordem) b = OPS.find((o) => o.id === id).f(b);
    setSaida(b);
    if (b === ALVO) {
      setErro("");
      venceu();
    } else {
      setErro("saída divergente — o pipeline não fecha o alvo.");
    }
  }

  function limpar() {
    setOrdem([]);
    setSaida(null);
    setErro("");
  }

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--compilador">
        <div className="vf__compilador-topo">
          <span>
            entrada <b className="mono">0x{hex(ENTRADA)}</b>{" "}
            <i className="mono">{bin(ENTRADA)}</i>
          </span>
          <span>
            alvo <b className="mono">0x{hex(ALVO)}</b>{" "}
            <i className="mono">{bin(ALVO)}</i>
          </span>
        </div>

        <div className="vf__pipeline">
          {Array.from({ length: 4 }, (_, i) => {
            const id = ordem[i];
            const op = OPS.find((o) => o.id === id);
            return (
              <button
                key={i}
                type="button"
                className="vf__slot"
                data-cheio={op ? "1" : "0"}
                onClick={() => (op ? remover(i) : null)}
                aria-label={op ? `remover ${op.nome}` : `posição ${i + 1} vazia`}
              >
                <span className="vf__slot-num mono">{i + 1}</span>
                <b>{op ? op.nome : "—"}</b>
              </button>
            );
          })}
        </div>

        <div className="vf__ops">
          {disponiveis.map((op) => (
            <button
              key={op.id}
              type="button"
              className="vf__op"
              onClick={() => adicionar(op.id)}
            >
              <b>{op.nome}</b>
            </button>
          ))}
        </div>

        <div className="vf__saida" data-ok={saida === ALVO ? "1" : "0"}>
          <span className="label">saída compilada</span>
          <b className="mono">{saida === null ? "—" : `0x${hex(saida)}`}</b>
          <i className="mono">{saida === null ? "" : bin(saida)}</i>
        </div>
      </div>

      <div className="vf__rodape">
        <span>
          operações <b>{ordem.length}/4</b>
        </span>
        <span className="inst__nota">clique um slot para devolver a operação</span>
        <button className="btn btn--ghost btn--mini" type="button" onClick={limpar}>
          limpar
        </button>
        <button className="btn btn--mini" type="button" onClick={compilar}>
          compilar
        </button>
      </div>

      {erro ? <p className="inst__erro">{erro}</p> : null}
      {saida === ALVO ? ok("alvo alcançado — pipeline compilado") : null}
    </Moldura>
  );
}
