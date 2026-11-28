/**
 * Estado dos instrumentos da Antena.
 *
 * Separado de progress.js porque é ferramenta, não enigma: não entra na
 * contagem de pacotes nem no log. Chave própria, sem migração.
 */

const CHAVE = "ram.antena.v1";

export function lerAntena() {
  try {
    const cru = localStorage.getItem(CHAVE);
    if (!cru) return { radio: false, satelite: false };
    const dado = JSON.parse(cru);
    return { radio: !!dado.radio, satelite: !!dado.satelite };
  } catch {
    return { radio: false, satelite: false };
  }
}

export function marcarAntena(id) {
  const atual = lerAntena();
  if (atual[id]) return atual;
  const novo = { ...atual, [id]: true };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {
    /* modo privado */
  }
  return novo;
}

export const especetroLiberado = () => lerAntena().satelite;
