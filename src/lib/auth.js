/**
 * Portão de credenciais do terminal.
 *
 * O bundle NÃO contém usuário nem senha em texto puro: só o SHA-256 de
 * (sal + valor normalizado). A conferência acontece no navegador, então isto
 * é um inibidor de acesso casual — não uma fronteira de segurança. Quem abre
 * o DevTools passa por cima. Para um ARG é o suficiente; está documentado no
 * README.
 *
 * crypto.subtle só existe em contexto seguro: https (Vercel) ou localhost.
 * Abrir o dist/index.html por file:// não funciona — use `npm run preview`.
 */

const ID_SALT = "RAM::ID::";
const KEY_SALT = "RAM::KEY::";
const SEAL_SALT = "RAM::SEAL::";

const ID_DIGEST =
  "578c5d77bb52835f7c9be01b7a99262ec3a45c3ffaceba7fed099976c250ab0c";
const KEY_DIGEST =
  "0db606d7f0af52e36d593e60b210e40870106e53a08e457d2977b1e3f2d83b85";

const SESSION_KEY = "ram.session.v1";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
// v2 invalida sessões emitidas antes do reset de 29/11/2026 (Setor 02 novo).
const SESSION_SCHEMA = 2;

export const cryptoAvailable = () =>
  typeof crypto !== "undefined" && !!crypto.subtle && !!crypto.subtle.digest;

export function normalizeId(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, "")
    .toLowerCase();
}

// A chave é hexadecimal: caixa não deveria importar.
export function normalizeKey(value) {
  return String(value ?? "").trim().toLowerCase();
}

export async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function digestEquals(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyCredentials(idRaw, keyRaw) {
  const idHash = await sha256Hex(ID_SALT + normalizeId(idRaw));
  const keyHash = await sha256Hex(KEY_SALT + normalizeKey(keyRaw));
  return {
    idOk: digestEquals(idHash, ID_DIGEST),
    keyOk: digestEquals(keyHash, KEY_DIGEST),
  };
}

/** Digest parcial da chave digitada — só para o readout do terminal. */
export async function keyPreview(keyRaw) {
  const value = normalizeKey(keyRaw);
  if (!value) return "";
  const digest = await sha256Hex(KEY_SALT + value);
  return digest.slice(0, 32);
}

/** Selo de um pacote (arquivo/canal). Sem keyDigest o pacote não abre. */
export async function verifySeal(keyRaw, keyDigest) {
  if (!keyDigest) return false;
  const digest = await sha256Hex(SEAL_SALT + normalizeKey(keyRaw));
  return digestEquals(digest, keyDigest);
}

function randomHex(bytes = 6) {
  const buf = new Uint8Array(bytes);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < buf.length; i += 1) buf[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function startSession(meta = {}) {
  const token = {
    v: SESSION_SCHEMA,
    t: Date.now(),
    n: randomHex(6),
    ...(meta?.forcado ? { f: 1 } : {}),
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(token));
  } catch {
    /* modo privado: sessão vive só na memória desta aba */
  }
  return token;
}

export function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const token = JSON.parse(raw);
    if (!token || token.v !== SESSION_SCHEMA) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    if (!Number.isFinite(token.t) || Date.now() - token.t > SESSION_TTL_MS) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function endSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* noop */
  }
}

/* ------------------------------------------------------------------ */
/* Pacotes já abertos — só sobrevive na aba (sessionStorage)            */
/* ------------------------------------------------------------------ */

const OPENED_KEY = "ram.opened.v1";

export function readOpened() {
  try {
    const raw = sessionStorage.getItem(OPENED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function markOpened(id) {
  try {
    const list = new Set(readOpened());
    list.add(id);
    sessionStorage.setItem(OPENED_KEY, JSON.stringify([...list]));
  } catch {
    /* noop */
  }
}
