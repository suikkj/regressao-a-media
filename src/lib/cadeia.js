import { UNLOCK_AT } from "./time.js";

/**
 * CADEIA DE ACESSO ANTECIPADO
 *
 * Oito ensaios. A fase 1 já nasce aberta; cada fase seguinte abre depois de um
 * portão de 6h contado da conclusão da anterior.
 *
 * O portão é comprimido quando falta pouco para o evento: se o jogador começar
 * tarde, a cadeia inteira ainda termina antes das 17h. Assim a promessa
 * ("desbloquear o site antes do horário") nunca vira mentira.
 */

export const CHAVE = "ram.cadeia.v1";
export const GATE_MS = 6 * 60 * 60 * 1000;
export const TOTAL = 8;

export const FASES = [
  { n: 1, cod: "ENS-01", nome: "Sintonia", func: "receptor de banda larga" },
  { n: 2, cod: "ENS-02", nome: "Roteador", func: "malha lógica de 4×4" },
  { n: 3, cod: "ENS-03", nome: "Repetição", func: "uplink de órbita baixa" },
  { n: 4, cod: "ENS-04", nome: "Filtro", func: "analisador de ruído" },
  { n: 5, cod: "ENS-05", nome: "Sonar", func: "mapeamento por eco" },
  { n: 6, cod: "ENS-06", nome: "Dedução", func: "cofre de cinco discos" },
  { n: 7, cod: "ENS-07", nome: "Roteador II", func: "malha lógica de 5×5" },
  { n: 8, cod: "ENS-08", nome: "Sincronia", func: "quatro eixos em fase" },
];

const vazio = { feitos: [], proximoEm: 0, usuario: "" };

export function lerCadeia() {
  try {
    const cru = localStorage.getItem(CHAVE);
    if (!cru) return { ...vazio };
    const d = JSON.parse(cru);
    return {
      feitos: Array.isArray(d?.feitos) ? d.feitos.filter((n) => n >= 1 && n <= TOTAL) : [],
      proximoEm: Number(d?.proximoEm) || 0,
      usuario: typeof d?.usuario === "string" ? d.usuario : "",
    };
  } catch {
    return { ...vazio };
  }
}

export function gravar(c) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(c));
  } catch {
    /* modo privado */
  }
  return c;
}

export const faseAtual = (c) => {
  for (let n = 1; n <= TOTAL; n += 1) if (!c.feitos.includes(n)) return n;
  return TOTAL + 1;
};

export const completa = (c = lerCadeia()) => c.feitos.length >= TOTAL;

/** A fase n está jogável agora? */
export function liberada(c, n, agora) {
  if (c.feitos.includes(n)) return true;
  if (n === 1) return true;
  if (n !== faseAtual(c)) return false;
  return agora >= c.proximoEm;
}

export function restanteMs(c, agora) {
  return Math.max(0, c.proximoEm - agora);
}

/** Marca a fase e calcula o portão da próxima. */
export function concluir(n, agora, extra = {}) {
  const c = lerCadeia();
  if (c.feitos.includes(n)) return c;
  const feitos = [...c.feitos, n].sort((a, b) => a - b);
  const faltam = TOTAL - feitos.length;
  const ateEvento = Math.max(0, UNLOCK_AT - agora);
  const portao = faltam <= 0 ? 0 : Math.min(GATE_MS, ateEvento / faltam);
  const novo = {
    ...c,
    ...extra,
    feitos,
    proximoEm: faltam <= 0 ? 0 : agora + portao,
  };
  return gravar(novo);
}

/** Quanto tempo cada portão durou nesta sessão (para a UI explicar a regra). */
export function duracaoPortao(agora, faltam) {
  const ateEvento = Math.max(0, UNLOCK_AT - agora);
  return faltam <= 0 ? 0 : Math.min(GATE_MS, ateEvento / faltam);
}

export const hhmmss = (ms) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(t / 3600)).padStart(2, "0");
  const m = String(Math.floor((t % 3600) / 60)).padStart(2, "0");
  const s = String(t % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};
