import { UNLOCK_AT } from "./time.js";

/**
 * CADEIA DE ACESSO ANTECIPADO
 *
 * Oito ensaios. A fase 1 já nasce aberta; cada fase seguinte abre depois de um
 * portão contado da conclusão da anterior (hoje zero: encadeia direto).
 *
 * O portão é comprimido quando falta pouco para o evento: se o jogador começar
 * tarde, a cadeia inteira ainda termina antes das 17h. Assim a promessa
 * ("desbloquear o site antes do horário") nunca vira mentira.
 */

export const CHAVE = "ram.cadeia.v1";
const ESQUEMA = 2;
// Espera depois de concluir cada ensaio. As fases 1 a 5 têm portão de 3h;
// da 6 em diante não há espera.
export const GATE_FASES = {
  1: 3 * 60 * 60 * 1000,
  2: 3 * 60 * 60 * 1000,
  3: 3 * 60 * 60 * 1000,
  4: 3 * 60 * 60 * 1000,
};
export const GATE_MS = 0;

/** Portão aplicável depois de concluir o ensaio n. */
export const portaoDe = (n) => (GATE_FASES[n] ?? GATE_MS);
export const TOTAL = 8;

export const FASES = [
  { n: 1, cod: "ENS-01", nome: "Sintonia", func: "receptor de banda larga" },
  { n: 2, cod: "ENS-02", nome: "Roteador", func: "malha lógica de 6×6" },
  { n: 3, cod: "ENS-03", nome: "Repetição", func: "uplink de órbita baixa" },
  { n: 4, cod: "ENS-04", nome: "Filtro", func: "analisador de ruído" },
  { n: 5, cod: "ENS-05", nome: "Sonar", func: "mapeamento por eco" },
  { n: 6, cod: "ENS-06", nome: "Dedução", func: "cofre de cinco discos" },
  { n: 7, cod: "ENS-07", nome: "Roteador II", func: "malha lógica de 16×16" },
  { n: 8, cod: "ENS-08", nome: "Sincronia", func: "quatro eixos em fase" },
];

const vazio = { feitos: [], proximoEm: 0, usuario: "", atual: 0, concluidoEm: 0, gateMs: 0, v: ESQUEMA };

export function lerCadeia() {
  let d = null;
  try {
    const cru = localStorage.getItem(CHAVE);
    if (!cru) return { ...vazio, v: ESQUEMA };
    d = JSON.parse(cru);
  } catch {
    return { ...vazio, v: ESQUEMA };
  }

  const c = {
    feitos: Array.isArray(d?.feitos) ? d.feitos.filter((n) => n >= 1 && n <= TOTAL) : [],
    proximoEm: Number(d?.proximoEm) || 0,
    usuario: typeof d?.usuario === "string" ? d.usuario : "",
    atual: Number(d?.atual) || 0,
    concluidoEm: Number(d?.concluidoEm) || 0,
    gateMs: Number(d?.gateMs) || 0,
    v: Number(d?.v) || 0,
  };

  // ── migrações ────────────────────────────────────────────────────────
  // O prazo fica GRAVADO no navegador quando a fase é concluída. Se a regra
  // do portão muda depois, quem já jogou continuaria cumprindo o prazo velho.
  // Estas duas linhas reescrevem o prazo de quem veio de antes.
  let mudou = false;
  const agora = Date.now();

  const ultima = c.feitos.length ? Math.max(...c.feitos) : 0;
  const esperado = portaoDe(ultima);
  if (c.gateMs !== esperado && c.concluidoEm) {
    c.proximoEm = c.concluidoEm + esperado;   // regra do portão mudou
    c.gateMs = esperado;
    mudou = true;
  }

  if (c.v !== ESQUEMA) {
    const teto = agora + GATE_MS;
    if (c.proximoEm > teto) c.proximoEm = teto;   // estado legado: nunca mais que um portão
    c.v = ESQUEMA;
    mudou = true;
  }
  if (mudou) {
    try { localStorage.setItem(CHAVE, JSON.stringify(c)); } catch { /* modo privado */ }
  }
  return c;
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
  // Soma dos portões que ainda faltam. Só comprime se essa soma não couber
  // no tempo até a janela — assim as 3h valem cheias quando há folga.
  let soma = 0;
  for (let k = n; k < TOTAL; k += 1) soma += portaoDe(k);
  const base = portaoDe(n);
  let portao = 0;
  if (faltam > 0 && soma > 0) {
    portao = soma <= ateEvento ? base : base * (ateEvento / soma);
  }
  const novo = {
    ...c,
    ...extra,
    feitos,
    atual: 0,
    concluidoEm: agora,
    gateMs: portao,
    v: ESQUEMA,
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

/** Marca qual ensaio está aberto na tela, para sobreviver a um F5. */
export function abrirEnsaio(n) {
  const c = lerCadeia();
  if (c.feitos.includes(n)) return c;
  return gravar({ ...c, atual: n });
}

/**
 * Qual ensaio deve reabrir ao carregar:
 * 1. o último aberto, se ainda não foi concluído e o portão permite;
 * 2. senão, o próximo da fila, se estiver liberado (primeiro uso cai aqui);
 * 3. senão, nenhum — a tela mostra o portão contando.
 */
export function ensaioParaRetomar(c = lerCadeia(), agora = Date.now()) {
  if (c.atual && !c.feitos.includes(c.atual) && liberada(c, c.atual, agora)) return c.atual;
  const proximo = faseAtual(c);
  if (proximo <= TOTAL && liberada(c, proximo, agora)) return proximo;
  return 0;
}
