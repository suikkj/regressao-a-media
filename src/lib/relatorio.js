/**
 * Portão dos capítulos do Relatório.
 *
 * O texto é liberado por setor concluído, não por setor apenas destravado:
 * o jogador precisa fechar os seis pacotes do setor. A build de inspeção
 * `VITE_ABRE_SETORES` passa `tudoAberto` para revisar o documento inteiro.
 */
export function capituloLiberado(secao, setoresConcluidos = [], tudoAberto = false) {
  if (tudoAberto) return true;
  const setor = Number(secao?.setor);
  if (!Number.isInteger(setor) || setor < 1) return false;
  return setoresConcluidos[setor - 1] === true;
}

export function capitulosLiberados(secoes = [], setoresConcluidos = [], tudoAberto = false) {
  return secoes.filter((secao) => capituloLiberado(secao, setoresConcluidos, tudoAberto)).length;
}
