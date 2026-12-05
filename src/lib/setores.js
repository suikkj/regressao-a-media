/**
 * PORTÃO ENTRE SETORES
 *
 * Um setor só abre o seguinte quando os seis pacotes dele foram resolvidos.
 * Os setores 01, 02 e 03 liberam o próximo na hora: o portão deles é zero.
 * Os setores 04 e 05 mantêm o cooldown padrão de 3 horas. O tempo é contado
 * do sexto selo, não do primeiro.
 *
 * Este arquivo é PURO (sem Vite, sem localStorage) para a suíte de testes
 * conseguir provar a aritmética do portão. O estado persistido fica em
 * `progress.js` (`ram.setores.v1`), no formato:
 *
 *   { v: 1, portoes: { "1": { concluidoEm: 1795…, gateMs: 10800000 } } }
 *
 * `concluidoEm` é a ENTRADA (quando o sexto pacote caiu) e `gateMs` é a regra
 * usada naquele dia. A leitura recalcula com a regra ATUAL: se o cooldown
 * mudar, ninguém fica preso ao prazo antigo.
 */

export const PACOTES_POR_SETOR = 6;
export const GATE_SETOR_MS = 3 * 60 * 60 * 1000; // 3 horas

/** Cooldown de saída de um setor concluído para o próximo. */
export function gateDoSetor(setorConcluido) {
  if (setorConcluido <= 3) return 0;
  return GATE_SETOR_MS;
}

/** Quanto falta do portão. Sem carimbo, não bloqueia (fallback honesto). */
export function restanteDePortao(portao, agora = Date.now(), gateMs = GATE_SETOR_MS) {
  if (!portao) return 0;
  const concluidoEm = Number(portao.concluidoEm) || 0;
  if (!concluidoEm) return 0;
  return Math.max(0, concluidoEm + gateMs - agora);
}

/** O setor está completo? (todos os seis pacotes resolvidos) */
export function setorCompleto(resolvidosNoSetor) {
  return resolvidosNoSetor >= PACOTES_POR_SETOR;
}
