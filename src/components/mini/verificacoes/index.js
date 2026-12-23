import CaboCruzado from "./CaboCruzado.jsx";
import PortaLogica from "./PortaLogica.jsx";
import Interferencia from "./Interferencia.jsx";
import Firewall from "./Firewall.jsx";
import PilhaPacotes from "./PilhaPacotes.jsx";
import CRC from "./CRC.jsx";
import HandshakeTriplo from "./HandshakeTriplo.jsx";
import CompiladorCego from "./CompiladorCego.jsx";
import SequenciaLuzes from "./SequenciaLuzes.jsx";

/**
 * As oito verificações de pista. A ordem é fixa porque o índice é derivado do
 * número do pacote e do número da pista:
 *
 *   índice = ((pacote − 1) × 3 + (pista − 1)) mod 8
 *
 * Isso distribui 108 portões (36 pacotes × 3 pistas) igualmente entre as oito
 * provas e evita repetir a mesma prova nas três pistas de um pacote.
 */
export const VERIFICACOES = [
  { Comp: CaboCruzado, nome: "Cabo cruzado", func: "CRUZAMENTO TX/RX" },
  { Comp: PortaLogica, nome: "Porta lógica", func: "TABELA-VERDADE" },
  { Comp: Interferencia, nome: "Interferência", func: "CANCELAMENTO DE FASE" },
  { Comp: Firewall, nome: "Firewall", func: "POLÍTICA DE PERÍMETRO" },
  { Comp: PilhaPacotes, nome: "Pilha de pacotes", func: "REMOÇÃO DE FRAGMENTOS" },
  { Comp: CRC, nome: "CRC", func: "INTEGRIDADE DE PACOTE" },
  { Comp: HandshakeTriplo, nome: "Handshake triplo", func: "ABERTURA DE CONEXÃO" },
  { Comp: CompiladorCego, nome: "Compilador cego", func: "PIPELINE DE OPERAÇÕES" },
];

/** Provas fixas de uma pista específica, fora do rodízio: "pacote-pista". */
const FIXAS = {
  "511-4": { Comp: SequenciaLuzes, nome: "Sequência de luzes", func: "REPETIÇÃO DE PADRÃO" },
};

export function verificacaoPara(numero, pista) {
  const fixa = FIXAS[`${numero}-${pista}`];
  if (fixa) return fixa;
  const indice = ((Math.max(1, numero) - 1) * 3 + (Math.max(1, pista) - 1)) % VERIFICACOES.length;
  return VERIFICACOES[indice];
}
