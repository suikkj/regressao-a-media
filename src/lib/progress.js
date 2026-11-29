/**
 * Estado do arquivo: pacotes resolvidos, notas e liberação de setores.
 *
 * Progresso vai para localStorage (sobrevive a recarregar e a fechar o
 * navegador). Não é segurança: é continuidade. Quem limpar o storage começa
 * do zero, e é justo que comece.
 */

import { SELOS } from "../content/selos.js";
import { PUZZLES } from "../content/puzzles.js";

const CHAVE_RESOLVIDOS = "ram.solved.v3";
const CHAVE_NOTAS = "ram.caderno.v1";
const CHAVE_PISTAS = "ram.pistas.v1";

/** Igual à de tools/selos.mjs. Mudar aqui exige regerar os selos. */
export function normalizar(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.,;:!?'"()]/g, "")
    .replace(/[-_/\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function digest(valor) {
  const bytes = new TextEncoder().encode("RAM::ANS::" + normalizar(valor));
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function conferir(id, respostas) {
  const campos = SELOS[id];
  if (!campos) return { ok: false, erros: [] };

  const resultado = [];
  for (let i = 0; i < campos.length; i += 1) {
    const tentativa = respostas[i] ?? "";
    if (!tentativa.trim()) {
      resultado.push(false);
      continue;
    }
    const d = await digest(tentativa);
    resultado.push(campos[i].includes(d));
  }

  return {
    ok: resultado.every(Boolean),
    erros: resultado.map((v, i) => (v ? null : i)).filter((v) => v !== null),
    acertos: resultado.filter(Boolean).length,
  };
}

/* ---------------- persistência ---------------- */

function ler(chave, fallback) {
  try {
    const raw = localStorage.getItem(chave);
    if (!raw) return fallback;
    const valor = JSON.parse(raw);
    return valor ?? fallback;
  } catch {
    return fallback;
  }
}

function escrever(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* modo privado */
  }
}

export function lerResolvidos() {
  const lista = ler(CHAVE_RESOLVIDOS, []);
  return new Set(Array.isArray(lista) ? lista : []);
}

export function salvarResolvidos(conjunto) {
  escrever(CHAVE_RESOLVIDOS, [...conjunto]);
}

export function lerNotas() {
  const notas = ler(CHAVE_NOTAS, {});
  return notas && typeof notas === "object" ? notas : {};
}

export function salvarNotas(notas) {
  escrever(CHAVE_NOTAS, notas);
}

const CHAVE_LOG = "ram.log.v1";

export function lerLog() {
  const lista = ler(CHAVE_LOG, []);
  return Array.isArray(lista) ? lista : [];
}

export function salvarLog(lista) {
  escrever(CHAVE_LOG, lista.slice(0, 24));
}

const CHAVE_RESPOSTAS = "ram.respostas.v1";

export function lerRespostas() {
  const mapa = ler(CHAVE_RESPOSTAS, {});
  return mapa && typeof mapa === "object" ? mapa : {};
}

export function salvarRespostas(id, valores) {
  const mapa = lerRespostas();
  mapa[id] = valores;
  escrever(CHAVE_RESPOSTAS, mapa);
}

export function lerPistas() {
  const pistas = ler(CHAVE_PISTAS, {});
  return pistas && typeof pistas === "object" ? pistas : {};
}

export function salvarPistas(pistas) {
  escrever(CHAVE_PISTAS, pistas);
}

/* ---------------- regras do arquivo ---------------- */

export const PISTAS_POR_PACOTE = 3;
export const MINIMO_PARA_ABRIR = 3;

export function resolvidosNoSetor(solved, setor) {
  return PUZZLES.filter((p) => p.sector === setor && solved.has(p.id)).length;
}

/** Setor 1 sempre aberto; os outros pedem 3 pacotes no setor anterior. */
export function setorLiberado(solved, setor) {
  // atalho de desenvolvimento: ?tudo=1 abre os seis setores sem marcar nada
  if (import.meta.env.DEV && typeof location !== "undefined" &&
      new URLSearchParams(location.search).has("tudo")) return true;
  if (setor <= 1) return true;
  return resolvidosNoSetor(solved, setor - 1) >= MINIMO_PARA_ABRIR;
}

export function progressoTotal(solved) {
  return { feitos: solved.size, total: PUZZLES.length };
}

export const TOTAL_PACOTES = PUZZLES.length;
