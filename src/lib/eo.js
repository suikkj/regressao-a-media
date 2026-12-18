import { EOS } from "../content/eo.js";
import { SELOS_EO } from "../content/selos-eo.js";
import { digest } from "./progress.js";

const CHAVE_EO = "ram.eo.resolvidos.v1";
const CHAVE_EO_RESPOSTAS = "ram.eo.respostas.v1";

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

/** Respostas já seladas (id do EO -> texto digitado), só para reexibir. */
export function lerEoRespostas() {
  try {
    const bruto = localStorage.getItem(CHAVE_EO_RESPOSTAS);
    if (!bruto) return {};
    const mapa = JSON.parse(bruto);
    return mapa && typeof mapa === "object" && !Array.isArray(mapa) ? mapa : {};
  } catch {
    return {};
  }
}

export function salvarEoRespostas(mapa) {
  try {
    localStorage.setItem(CHAVE_EO_RESPOSTAS, JSON.stringify(mapa));
  } catch {
    /* modo privado */
  }
}

/** Confere um único EO: true quando a resposta está entre as aceitas. */
export async function conferirEoItem(id, valor) {
  const aceitos = SELOS_EO[id]?.[0] ?? [];
  if (!aceitos.length) return false;
  const hash = await digest(valor);
  return aceitos.includes(hash);
}

/**
 * Confere os seis EO de uma vez. Sem feedback parcial: qualquer campo errado
 * devolve `ok: false` e a lista de ids recusados; a UI mostra só o selo
 * recusado. Não toca em `resolvidos`, portões ou setores.
 */
export async function conferirEo(respostas) {
  const erros = [];
  for (const eo of EOS) {
    const ok = await conferirEoItem(eo.id, respostas?.[eo.id] ?? "");
    if (!ok) erros.push(eo.id);
  }
  return { ok: erros.length === 0, erros };
}
