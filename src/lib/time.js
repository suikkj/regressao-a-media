/**
 * Fonte única de tempo do terminal.
 *
 * A janela de acesso é um INSTANTE ABSOLUTO (2026-11-29T17:00:00-03:00).
 * Nunca some contadores: todo cálculo parte de Date.now() para não acumular
 * deriva e para não depender de setInterval disparar na hora certa.
 *
 * Em dev existe um override por query string (?t=2026-11-29T16:59:50-03:00)
 * que vira OFFSET, então o relógio continua andando — dá para assistir a
 * janela abrir sem esperar até as 17h. Em produção o Vite troca
 * import.meta.env.DEV por false e o bloco é removido do bundle.
 */

export const UNLOCK_AT = Date.parse("2026-11-29T17:00:00-03:00"); // 1795982400000
// 48h: com a data nova o terminal fica mais de um dia na ante-sala, e uma
// janela de 24h deixaria a barra travada no piso por horas.
export const PROGRESS_WINDOW_MS = 48 * 60 * 60 * 1000;
export const TIMEZONE = "America/Sao_Paulo";

const DEV_OFFSET = (() => {
  if (!import.meta.env.DEV || typeof location === "undefined") return 0;
  const raw = new URLSearchParams(location.search).get("t");
  if (!raw) return 0;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed - Date.now() : 0;
})();

export function now() {
  return Date.now() + DEV_OFFSET;
}

export function remainingMs(t) {
  return Math.max(0, UNLOCK_AT - t);
}

export function isOpen(t) {
  return t >= UNLOCK_AT;
}

/**
 * Progresso da "reconstrução do índice": 0% ao abrir a janela de 48h de
 * antecedência, 100% exatamente às 17h. Fica travado em 99.999 enquanto o
 * segundo final não chega, para o número nunca mentir.
 */
export function progress(t) {
  if (isOpen(t)) return 100;
  const left = remainingMs(t);
  const elapsed = PROGRESS_WINDOW_MS - Math.min(PROGRESS_WINDOW_MS, left);
  const pct = (elapsed / PROGRESS_WINDOW_MS) * 100;
  return Math.min(99.999, Math.max(0.4, pct));
}

export function splitRemaining(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const TIME_FMT = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const DATE_FMT = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function clockBRT(t) {
  return TIME_FMT.format(new Date(t));
}

export function dateBRT(t) {
  return DATE_FMT.format(new Date(t));
}

export function pad(n) {
  return String(n).padStart(2, "0");
}
