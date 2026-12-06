import { EOS } from "../content/eo.js";
import { SELOS_EO } from "../content/selos-eo.js";
import { digest } from "./progress.js";

const CHAVE_EO = "ram.eo.resolvidos.v1";

export function lerEoResolvidos() {
  try {
    const bruto = localStorage.getItem(CHAVE_EO);
    if (!bruto) return new Set();
    const lista = JSON.parse(bruto);
    return new Set(Array.isArray(lista) ? lista : []);
  } catch {
    return new Set();
  }
}

export function salvarEoResolvidos(conjunto) {
  try {
    localStorage.setItem(CHAVE_EO, JSON.stringify([...conjunto]));
  } catch {
    /* modo privado */
  }
}

/**
 * Confere os seis EO de uma vez. Sem feedback parcial: qualquer campo errado
 * devolve `ok: false` e a lista de ids recusados; a UI mostra só o selo
 * recusado. Não toca em `resolvidos`, portões ou setores.
 */
export async function conferirEo(respostas) {
  const erros = [];
  for (const eo of EOS) {
    const aceitos = SELOS_EO[eo.id]?.[0] ?? [];
    const valor = respostas?.[eo.id] ?? "";
    const hash = await digest(valor);
    if (!aceitos.includes(hash)) erros.push(eo.id);
  }
  return { ok: erros.length === 0, erros };
}
