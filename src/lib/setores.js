/**
 * PORTÃO ENTRE SETORES
 *
 * Um setor só abre o seguinte quando TODOS os pacotes dele foram resolvidos.
 * Os setores 01, 02 e 03 liberam o próximo na hora.
 *
 * Os setores 05 (RAM-501..512) e 06 (RAM-513..524) têm 12 pacotes; os outros, 6.
 *
 * Tempo:
 *   - Setor 05: timer GLOBAL de 8 horas contado do deploy (ABERTURA_SETOR5_EM),
 *     independente de quando o jogador fechou o 04 ou os EO do 04. Antes de
 *     ABERTURA_SETOR5_EM ninguém entra; depois, quem tem o 04 (6/6) e os seis
 *     EO entra na hora.
 *   - Setor 06: 12 horas contadas do 12º pacote do 05 (concluidoEm + gateMs),
 *     gravado em `ram.setores.v1`:
 *
 *   { v: 1, portoes: { "5": { concluidoEm: 1797…, gateMs: 43200000 } } }
 *
 * `concluidoEm` é a ENTRADA (quando o último pacote caiu) e `gateMs` é a regra
 * usada naquele dia. A leitura recalcula com a regra ATUAL: se o cooldown
 * mudar, ninguém fica preso ao prazo antigo.
 *
 * Este arquivo é PURO (sem Vite, sem localStorage) para a suíte de testes
 * conseguir provar a aritmética do portão.
 */

export const PACOTES_POR_SETOR = 6;
export const PACOTES_SETOR5 = 12;
export const PACOTES_SETOR6 = 12;

/** Quantos pacotes um setor tem (o 05 e o 06 têm doze; os demais, seis). */
export function pacotesDoSetor(setor) {
  if (setor === 5) return PACOTES_SETOR5;
  if (setor === 6) return PACOTES_SETOR6;
  return PACOTES_POR_SETOR;
}

/** 12 horas entre fechar o Setor 05 e o Setor 06 abrir. */
export const GATE_SETOR6_MS = 12 * 60 * 60 * 1000;

/**
 * Instante (epoch ms) em que o Setor 05 abre para todo mundo: o commit do
 * deploy + 8 horas. Não depende de quando cada um fechou o Setor 04 nem os
 * EO. 2026-12-21 11:45:00 BRT.
 */
export const ABERTURA_SETOR5_EM = 1797864300000;

/** Portão de saída de um setor concluído para o próximo. */
export function gateDoSetor(setorConcluido) {
  if (setorConcluido === 5) return GATE_SETOR6_MS;
  return 0;
}

/** Quanto falta para a abertura global do Setor 05. */
export function restanteAberturaSetor5(agora = Date.now()) {
  return Math.max(0, ABERTURA_SETOR5_EM - agora);
}

/** Quanto falta do portão de um setor. Sem carimbo, não bloqueia (fallback honesto). */
export function restanteDePortao(portao, agora = Date.now(), gateMs = 0) {
  if (!portao) return 0;
  const concluidoEm = Number(portao.concluidoEm) || 0;
  if (!concluidoEm) return 0;
  return Math.max(0, concluidoEm + gateMs - agora);
}

/** O setor está completo? (todos os pacotes do setor resolvidos) */
export function setorCompleto(resolvidosNoSetor, setor = null) {
  return resolvidosNoSetor >= (setor === null ? PACOTES_POR_SETOR : pacotesDoSetor(setor));
}
