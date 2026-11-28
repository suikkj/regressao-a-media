/**
 * Recompensas cifradas.
 *
 * O bundle leva só o ciphertext (AES-GCM). A chave é SHA-256("RAM::REW::" +
 * resposta normalizada) — ou seja, a própria solução. Quem resolveu decifra;
 * quem abrir o DevTools e procurar a resposta no bundle não encontra nada além
 * de bytes.
 *
 * Não é criptografia inquebrável: quem chutar a resposta certa decifra, que é
 * exatamente o comportamento desejado.
 */

import { RECOMPENSAS } from "../content/rewards.js";
import { normalizar } from "./progress.js";

const cache = new Map();

const b64ParaBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export async function abrirRecompensa(id, resposta) {
  if (cache.has(id)) return cache.get(id);

  const cifrada = RECOMPENSAS[id];
  if (!cifrada || !resposta?.trim()) return null;
  if (typeof crypto === "undefined" || !crypto.subtle) return null;

  try {
    const bruto = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode("RAM::REW::" + normalizar(resposta))
    );
    const chave = await crypto.subtle.importKey("raw", bruto, "AES-GCM", false, [
      "decrypt",
    ]);
    const claro = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64ParaBytes(cifrada.iv) },
      chave,
      b64ParaBytes(cifrada.ct)
    );
    const texto = new TextDecoder().decode(claro);
    cache.set(id, texto);
    return texto;
  } catch {
    return null;
  }
}
