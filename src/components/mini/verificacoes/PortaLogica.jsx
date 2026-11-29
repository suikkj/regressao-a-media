import { useEffect, useMemo, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · PORTA LÓGICA
 *
 * Duas portas em série: ((A op1 B) op2 C). O jogador troca o tipo de cada
 * porta (E, OU, XOR) até a coluna "saída" bater com a tabela-verdade exigida
 * nas quatro linhas. A tabela é o contrato; não há uma combinação escondida.
 */

const OPS = [
  { id: "AND", sim: "&", nome: "E", f: (a, b) => a & b },
  { id: "OR", sim: "|", nome: "OU", f: (a, b) => a | b },
  { id: "XOR", sim: "^", nome: "XOR", f: (a, b) => a ^ b },
];

const LINHAS = [
  { a: 0, b: 1, c: 1, alvo: 1 },
  { a: 1, b: 1, c: 0, alvo: 0 },
  { a: 1, b: 0, c: 1, alvo: 1 },
  { a: 0, b: 0, c: 1, alvo: 0 },
];

const DICA =
  "E (&) só dá 1 com dois 1. OU (|) dá 1 com qualquer 1. XOR (^) dá 1 quando " +
  "os dois são diferentes. Troque as duas portas até a saída bater com a tabela.";

const porId = (id) => OPS.find((o) => o.id === id);

export default function PortaLogica({ fase, onWin }) {
  const [portas, setPortas] = useState(["AND", "OR"]);
  const venceu = useVitoria(onWin);

  const op1 = porId(portas[0]);
  const op2 = porId(portas[1]);

  const linhas = useMemo(
    () =>
      LINHAS.map((linha) => {
        const meio = op1.f(linha.a, linha.b);
        const saida = op2.f(meio, linha.c);
        return { ...linha, meio, saida, ok: saida === linha.alvo };
      }),
    [op1, op2]
  );

  const acertos = linhas.filter((l) => l.ok).length;

  useEffect(() => {
    if (acertos === LINHAS.length) venceu();
  }, [acertos, venceu]);

  function trocar(indice) {
    setPortas((antes) => {
      const novo = [...antes];
      const atual = OPS.findIndex((o) => o.id === novo[indice]);
      novo[indice] = OPS[(atual + 1) % OPS.length].id;
      return novo;
    });
  }

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--porta">
        <div className="vf__circuito">
          <span className="vf__entrada">A</span>
          <span className="vf__entrada">B</span>
          <button
            type="button"
            className="vf__porta"
            onClick={() => trocar(0)}
            aria-label={`porta 1: ${op1.nome}; clique para trocar`}
          >
            <b>{op1.sim}</b>
            <i>{op1.nome}</i>
          </button>
          <span className="vf__seta" aria-hidden="true">
            →
          </span>
          <span className="vf__entrada">C</span>
          <button
            type="button"
            className="vf__porta"
            onClick={() => trocar(1)}
            aria-label={`porta 2: ${op2.nome}; clique para trocar`}
          >
            <b>{op2.sim}</b>
            <i>{op2.nome}</i>
          </button>
          <span className="vf__seta" aria-hidden="true">
            →
          </span>
          <span className="vf__saida" data-ok={acertos === LINHAS.length ? "1" : "0"}>
            S
          </span>
        </div>

        <p className="vf__formula mono">
          S = ((A {op1.sim} B) {op2.sim} C)
        </p>

        <table className="vf__tabela">
          <thead>
            <tr>
              <th>A</th>
              <th>B</th>
              <th>C</th>
              <th>meio</th>
              <th>saída</th>
              <th>alvo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {linhas.map((l, i) => (
              <tr key={i} data-ok={l.ok ? "1" : "0"}>
                <td className="mono">{l.a}</td>
                <td className="mono">{l.b}</td>
                <td className="mono">{l.c}</td>
                <td className="mono vf__mudo">{l.meio}</td>
                <td className="mono">{l.saida}</td>
                <td className="mono">{l.alvo}</td>
                <td className="vf__status">{l.ok ? "✓" : "×"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="vf__rodape">
        <span>
          linhas fechadas <b>{acertos}/4</b>
        </span>
        <span className="inst__nota">clique nas portas para trocar E / OU / XOR</span>
      </div>

      {acertos === LINHAS.length ? ok("tabela fechada — porta lógica verificada") : null}
    </Moldura>
  );
}
