import { useEffect, useRef, useState } from "react";
import Firewall from "./verificacoes/Firewall.jsx";
import { SintoniaProva } from "./SintoniaProva.jsx";
import PortaLogica from "./verificacoes/PortaLogica.jsx";
import PilhaPacotes from "./verificacoes/PilhaPacotes.jsx";
import Interferencia from "./verificacoes/Interferencia.jsx";
import CRC from "./verificacoes/CRC.jsx";
import CompiladorCego from "./verificacoes/CompiladorCego.jsx";
import HandshakeTriplo from "./verificacoes/HandshakeTriplo.jsx";

/**
 * RAM-017 · DESBLOQUEANDO
 *
 * Não há campo de resposta. O pacote abre quando as oito provas forem
 * concluídas na ordem definida pelo autor. O estado fica no navegador para
 * sobreviver a um F5 no meio da sequência.
 */
const ETAPAS = [
  { Comp: Firewall, nome: "Firewall", func: "POLÍTICA DE PERÍMETRO" },
  { Comp: SintoniaProva, nome: "Sintonia", func: "CALIBRAGEM DE BANDA" },
  { Comp: PortaLogica, nome: "Porta lógica", func: "TABELA-VERDADE" },
  { Comp: PilhaPacotes, nome: "Pilha de pacotes", func: "REMOÇÃO DE FRAGMENTOS" },
  { Comp: Interferencia, nome: "Interferência", func: "CANCELAMENTO DE FASE" },
  { Comp: CRC, nome: "CRC", func: "INTEGRIDADE DE PACOTE" },
  { Comp: CompiladorCego, nome: "Compilador cego", func: "PIPELINE DE OPERAÇÕES" },
  { Comp: HandshakeTriplo, nome: "Handshake triplo", func: "ABERTURA DE CONEXÃO" },
];

const CHAVE = "ram.ram017.v1";

function lerIndice() {
  try {
    const n = Number(localStorage.getItem(CHAVE));
    return Number.isInteger(n) && n >= 0 && n <= ETAPAS.length ? n : 0;
  } catch {
    return 0;
  }
}

function gravarIndice(n) {
  try {
    localStorage.setItem(CHAVE, String(n));
  } catch {
    /* modo privado */
  }
}

export default function ProvasRam017({ onWin }) {
  const [indice, setIndice] = useState(lerIndice);
  const [concluido, setConcluido] = useState(() => lerIndice() >= ETAPAS.length);
  const avisou = useRef(false);

  useEffect(() => {
    if (!concluido || avisou.current) return;
    avisou.current = true;
    onWin();
  }, [concluido, onWin]);

  function vencer() {
    const proximo = Math.min(ETAPAS.length, indice + 1);
    gravarIndice(proximo);
    setIndice(proximo);
    if (proximo >= ETAPAS.length) setConcluido(true);
  }

  const etapa = ETAPAS[indice];
  const Comp = etapa?.Comp;

  return (
    <div className="artifact provas">
      <div className="artifact__bar">
        <span className="label">sequência de desbloqueio</span>
        <span className="artifact__hint">
          {concluido ? "oito provas concluídas" : `${indice}/8 provas`}
        </span>
      </div>

      <div className="provas__trilha" aria-label="Ordem das provas">
        {ETAPAS.map((e, i) => (
          <span
            key={e.nome}
            className="provas__etapa"
            data-feito={i < indice || concluido ? "1" : "0"}
            data-atual={i === indice && !concluido ? "1" : "0"}
          >
            <b className="mono">{String(i + 1).padStart(2, "0")}</b>
            <i>{e.nome}</i>
          </span>
        ))}
      </div>

      {concluido ? (
        <p className="ens__ok">oito provas concluídas — o pacote se resolveu.</p>
      ) : Comp ? (
        <Comp
          fase={{
            cod: `RAM-017 / PROVA ${String(indice + 1).padStart(2, "0")}`,
            func: etapa.func,
            nome: etapa.nome,
          }}
          onWin={vencer}
        />
      ) : null}

      <p className="inst__nota">
        Não há resposta para digitar. Cada prova concluída libera a seguinte;
        a oitava fecha o pacote.
      </p>
    </div>
  );
}
