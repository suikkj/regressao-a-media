/**
 * Recompensas cifradas.
 *
 * O bundle leva só os ciphertexts (AES-GCM), um por resposta aceita. A chave é
 * SHA-256("RAM::REW::" + resposta normalizada) — ou seja, a própria solução.
 * quem abrir o DevTools e procurar a resposta no bundle não encontra nada além
 * de bytes.
 *
 * Não é criptografia inquebrável: quem chutar a resposta certa decifra, que é
 * exatamente o comportamento desejado.
 */

import { DESVIOS, RECOMPENSAS } from "../content/rewards.js";
import { normalizar } from "./progress.js";

const cache = new Map();

const b64ParaBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export async function abrirRecompensa(id, resposta) {
  if (cache.has(id)) return cache.get(id);

  const texto = await decifrar(RECOMPENSAS[id], resposta);
  if (texto) cache.set(id, texto);
  return texto;
}

/** Resposta errada que leva a outro lugar: devolve o link, ou null. */
export async function abrirDesvio(id, resposta) {
  return decifrar(DESVIOS[id], resposta);
}

async function decifrar(lista, resposta) {
  if (!lista || !resposta?.trim()) return null;
  if (typeof crypto === "undefined" || !crypto.subtle) return null;

  try {
    const bruto = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode("RAM::REW::" + normalizar(resposta))
    );
    const chave = await crypto.subtle.importKey("raw", bruto, "AES-GCM", false, [
      "decrypt",
    ]);
    // Cada resposta aceita tem a sua própria cifra; tenta todas até abrir.
    for (const cifrada of Array.isArray(lista) ? lista : [lista]) {
      try {
        const claro = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: b64ParaBytes(cifrada.iv) },
          chave,
          b64ParaBytes(cifrada.ct)
        );
        return new TextDecoder().decode(claro);
      } catch {
        /* variante não é esta; tenta a próxima */
      }
    }
    return null;
  } catch {
    return null;
  }
}
