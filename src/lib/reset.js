/**
 * RESET GLOBAL DE PROGRESSO
 *
 * Os enigmas mudaram (Setor 02 refeito), então todo progresso anterior virou
 * lixo: pacotes resolvidos, pistas, caderno, respostas, cadeia do acesso
 * forçado e sessões. Em vez de pedir para cada jogador limpar o navegador,
 * o app carrega uma EPOCH. Se a epoch gravada no navegador não bate com a
 * atual, apaga tudo o que começa com `ram.` e regrava a nova.
 *
 * Isso desloga todo mundo (a sessão é uma chave `ram.`), zera o arquivo e
 * limpa o Cache Storage. Roda antes do React montar, em `main.jsx`.
 *
 * Para forçar um novo reset no futuro: mude EPOCH para outra string.
 */

export const EPOCH = "2026-11-29-setor2";

const CHAVE_EPOCH = "ram.epoch.v1";
const PREFIXO = "ram.";

function limparPrefixo(store) {
  if (!store) return;
  const chaves = [];
  try {
    for (let i = 0; i < store.length; i += 1) {
      const chave = store.key(i);
      if (chave && chave.startsWith(PREFIXO)) chaves.push(chave);
    }
    for (const chave of chaves) store.removeItem(chave);
  } catch {
    /* modo privado / storage bloqueado */
  }
}

/** Limpa Cache Storage e service workers antigos, se existirem. */
function limparCache() {
  try {
    if (typeof caches !== "undefined" && caches?.keys) {
      caches
        .keys()
        .then((chaves) => Promise.all(chaves.map((chave) => caches.delete(chave))))
        .catch(() => {});
    }
  } catch {
    /* sem Cache API */
  }

  try {
    if (typeof navigator !== "undefined" && navigator.serviceWorker?.getRegistrations) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registros) => Promise.all(registros.map((r) => r.unregister())))
        .catch(() => {});
    }
  } catch {
    /* sem service worker */
  }
}

/** Devolve true quando esta carga acabou de resetar o navegador. */
export function aplicarReset() {
  let atual = null;
  try {
    atual = localStorage.getItem(CHAVE_EPOCH);
  } catch {
    return false;
  }
  if (atual === EPOCH) return false;

  limparPrefixo(localStorage);
  try {
    limparPrefixo(sessionStorage);
  } catch {
    /* modo privado */
  }

  // A chave da epoch é regravada DEPOIS da limpeza (ela também é `ram.`).
  try {
    localStorage.setItem(CHAVE_EPOCH, EPOCH);
  } catch {
    /* modo privado: sem epoch, o reset roda de novo na próxima carga */
  }

  limparCache();
  return true;
}
