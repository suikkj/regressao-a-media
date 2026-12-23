/**
 * Estado do arquivo: pacotes resolvidos, notas e liberação de setores.
 *
 * Progresso vai para localStorage (sobrevive a recarregar e a fechar o
 * navegador). Não é segurança: é continuidade. Quem limpar o storage começa
 * do zero, e é justo que comece.
 */

import { SELOS } from "../content/selos.js";
import { PUZZLES } from "../content/puzzles.js";
import {
  ABERTURA_SETOR5_EM,
  GATE_SETOR6_MS,
  PACOTES_POR_SETOR,
  PACOTES_SETOR5,
  pacotesDoSetor,
  gateDoSetor,
  restanteAberturaSetor5,
  restanteDePortao,
  setorCompleto,
} from "./setores.js";

export {
  ABERTURA_SETOR5_EM,
  GATE_SETOR6_MS,
  PACOTES_POR_SETOR,
  PACOTES_SETOR5,
  pacotesDoSetor,
};

const CHAVE_RESOLVIDOS = "ram.solved.v3";
const CHAVE_NOTAS = "ram.caderno.v1";
const CHAVE_PISTAS = "ram.pistas.v1";
const CHAVE_PORTES = "ram.setores.v1";
const ESQUEMA_PORTES = 1;

// Build de inspeção: `VITE_TRAVA_SETORES=1 npm run build` fecha os seis
// setores, inclusive o 01, para revisar o estado "tudo lacrado". O build
// normal não define a variável e nada muda.
const TRAVA_SETORES =
  typeof import.meta.env !== "undefined" &&
  import.meta.env.VITE_TRAVA_SETORES === "1";
export const ABRE_SETORES =
  typeof import.meta.env !== "undefined" &&
  import.meta.env.VITE_ABRE_SETORES === "1";
const TUDO =
  typeof import.meta.env !== "undefined" &&
  import.meta.env.DEV &&
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).has("tudo");

/** Igual à de tools/selos.mjs. Mudar aqui exige regerar os selos. */
export function normalizar(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.,;:!?'"()]/g, "")
    .replace(/(^|[^\w])-(?=\d)/g, "$1\u2212")
    .replace(/[-_/\\]/g, " ")
    .replace(/\u2212/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** Senha de entrada do setor 03. Fica fora das descrições: é uma porta, não uma pista. */
export const SENHA_SETOR3 = "Carlito Pascoal";

export function senhaSetor3Valida(valor) {
  return normalizar(valor) === normalizar(SENHA_SETOR3);
}

/** Porta do setor 04, cobrada assim que o setor 03 fecha. */
export const SENHA_SETOR4 = "Obrigada Carlito";
export const PERGUNTA_SETOR4 =
  "Qual a última frase que a Oribela fala no vídeo dela?";

export function senhaSetor4Valida(valor) {
  return normalizar(valor) === normalizar(SENHA_SETOR4);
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

/**
 * Pacote anterior na ordem interna do setor. A cadeia é numérica: RAM-003
 * só abre depois de RAM-002, e assim por diante. O primeiro pacote de cada
 * setor nasce aberto quando o setor é liberado.
 */
export function pacoteAnterior(puzzle) {
  const lista = PUZZLES.filter((p) => p.sector === puzzle.sector).sort((a, b) =>
    a.id.localeCompare(b.id)
  );
  const indice = lista.findIndex((p) => p.id === puzzle.id);
  return indice > 0 ? lista[indice - 1] : null;
}

export function pacoteDesbloqueado(resolvidos, puzzle) {
  // Build de inspeção: todos os setores e pacotes abertos para revisão.
  if (ABRE_SETORES) return true;
  const anterior = pacoteAnterior(puzzle);
  return !anterior || resolvidos.has(anterior.id);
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

/* ---------------- portões entre setores ---------------- */

/**
 * Carimbos de conclusão por setor. O `gateMs` gravado é histórico; a leitura
 * recalcula sempre com a regra atual (`gateDoSetor`), então mudar o cooldown
 * no código vale para todo mundo — inclusive para quem já tinha concluído.
 */
export function lerPortoes() {
  const bruto = ler(CHAVE_PORTES, null);
  const fonte =
    bruto && typeof bruto === "object" && bruto.portoes && typeof bruto.portoes === "object"
      ? bruto.portoes
      : {};
  const portoes = {};
  for (const [chave, valor] of Object.entries(fonte)) {
    const n = Number(chave);
    if (!Number.isInteger(n) || n < 1 || n > 6) continue;
    const concluidoEm = Number(valor?.concluidoEm) || 0;
    if (!concluidoEm) continue;
    portoes[n] = {
      concluidoEm,
      gateMs: gateDoSetor(n),
      v: ESQUEMA_PORTES,
    };
  }
  return { v: ESQUEMA_PORTES, portoes };
}

/** Marca o instante do sexto selo. Idempotente: o primeiro carimbo vence. */
export function marcarSetorConcluido(setor, quando = Date.now()) {
  const estado = lerPortoes();
  if (estado.portoes[setor]) return estado;
  estado.portoes[setor] = {
    concluidoEm: quando,
    gateMs: gateDoSetor(setor),
    v: ESQUEMA_PORTES,
  };
  escrever(CHAVE_PORTES, estado);
  return estado;
}

/**
 * Quanto falta para o setor `setor` abrir. Devolve 0 quando o portão não se
 * aplica (setor 1, setor anterior incompleto ou portão já vencido) — quem
 * chama distingue "lacrado por conteúdo" de "lacrado por tempo" olhando o
 * número de pacotes do setor anterior.
 *
 * O Setor 05 não usa carimbo por jogador: ele abre no instante global
 * `ABERTURA_SETOR5_EM` (commit + 8h), valendo para quem fechou o 04 e os EO
 * hoje ou há dias. O Setor 06 usa as 12h contadas do último pacote do 05.
 */
export function restanteSetor(solved, setor, agora = Date.now()) {
  if (ABRE_SETORES) return 0;
  if (setor <= 1) return 0;
  if (!setorCompleto(resolvidosNoSetor(solved, setor - 1), setor - 1)) return 0;
  if (setor === 5) return restanteAberturaSetor5(agora);
  return restanteDePortao(
    lerPortoes().portoes[setor - 1],
    agora,
    gateDoSetor(setor - 1)
  );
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

const CHAVE_ACESSO_SETOR3 = "ram.acesso.setor3.v3";

export function lerAcessoSetor3() {
  return ler(CHAVE_ACESSO_SETOR3, false) === true;
}

export function salvarAcessoSetor3() {
  escrever(CHAVE_ACESSO_SETOR3, true);
}

const CHAVE_ACESSO_SETOR4 = "ram.acesso.setor4.v1";

export function lerAcessoSetor4() {
  return ler(CHAVE_ACESSO_SETOR4, false) === true;
}

export function salvarAcessoSetor4() {
  escrever(CHAVE_ACESSO_SETOR4, true);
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

export function resolvidosNoSetor(solved, setor) {
  return PUZZLES.filter((p) => p.sector === setor && solved.has(p.id)).length;
}

/** O setor anterior foi até o fim? (todos os pacotes: seis, ou doze no 05 e no 06) */
export function setorConcluido(solved, setor) {
  return setorCompleto(resolvidosNoSetor(solved, setor), setor);
}

/**
 * O setor já foi conquistado pelo conteúdo, mesmo que o cooldown ainda esteja
 * correndo? É esta pergunta que decide se o nome do setor pode aparecer no
 * índice. Setor 1 nasce desbloqueado; do 2 em diante, o anterior precisa ter
 * os seis pacotes resolvidos. O cooldown não esconde o nome — ele só impede a
 * entrada.
 */
export function setorDesbloqueado(solved, setor) {
  if (TRAVA_SETORES) return false;
  if (ABRE_SETORES || TUDO) return true;
  if (setor <= 1) return true;
  return setorConcluido(solved, setor - 1);
}

/**
 * Setor 1 sempre aberto. Do 2 em diante: o anterior precisa estar 100%
 * concluído. Os setores 01, 02 e 03 liberam o próximo na hora; o setor 05
 * abre num instante global marcado no código (`ABERTURA_SETOR5_EM`, commit
 * + 8h), independente de quanto tempo faz que o jogador fechou o 04 e os EO;
 * o setor 06 abre 12h depois de o 05 fechar (12/12).
 *
 * O Setor 05 exige também os seis selos EO do pós-Setor 04. O argumento
 * `eoResolvidos` é um Set com os ids EO já reconhecidos; quando omitido,
 * o Setor 05 fica fechado (a regra é obrigatória, não opcional).
 *
 * `agora` é passado de fora para a UI poder contar ao vivo e para o override
 * de tempo do modo dev valer também aqui.
 */
export function setorLiberado(solved, setor, agora = Date.now(), eoResolvidos = null) {
  if (!setorDesbloqueado(solved, setor)) return false;
  if (setor <= 1 || ABRE_SETORES || TUDO) return true;
  if (setor === 5 && (eoResolvidos?.size ?? 0) < 6) return false;
  return restanteSetor(solved, setor, agora) <= 0;
}

export function progressoTotal(solved) {
  return { feitos: solved.size, total: PUZZLES.length };
}

export const TOTAL_PACOTES = PUZZLES.length;

/* ---------------- troca do Setor 04 ---------------- */

/**
 * Os seis pacotes do Setor 04 foram trocados mantendo os ids RAM-019 a 024.
 * Quem resolveu os antigos não pode ver os novos como resolvidos: apaga só o
 * progresso desses seis (resolvidos, pistas e respostas salvas), uma vez por
 * navegador. Senha, carimbo do setor e selos EO ficam.
 */
export const CHAVE_TROCA_SETOR4 = "ram.troca.setor4.v1";
export const PACOTES_SETOR4_TROCADOS = ["RAM-019", "RAM-020", "RAM-021", "RAM-022", "RAM-023", "RAM-024"];

export function migrarTrocaSetor4() {
  if (typeof localStorage === "undefined") return false;
  if (ler(CHAVE_TROCA_SETOR4, false) === true) return false;
  const antigos = PACOTES_SETOR4_TROCADOS;
  salvarResolvidos(new Set([...lerResolvidos()].filter((id) => !antigos.includes(id))));
  for (const chave of [CHAVE_PISTAS, CHAVE_RESPOSTAS]) {
    const mapa = ler(chave, {});
    if (mapa && typeof mapa === "object") {
      antigos.forEach((id) => delete mapa[id]);
      escrever(chave, mapa);
    }
  }
  escrever(CHAVE_TROCA_SETOR4, true);
  return true;
}

/* ---------------- troca do Setor 05 (Goatbela) ---------------- */

/**
 * Os seis pacotes antigos do Setor 05 (RAM-025..030) saíram: o setor agora é o
 * diário da Goatbela, com 12 pacotes (RAM-501..512). Apaga uma vez por
 * navegador o progresso antigo desses seis e o do RAM-036 (o selo final lia a
 * chave velha do setor 05, que mudou), e limpa os carimbos de tempo dos
 * setores 04 e 05 (o 05 passou a ter timer global e o 06 conta 12h do 05).
 * Senha, EO e os demais setores ficam.
 */
export const CHAVE_TROCA_SETOR5 = "ram.troca.setor5.v1";
export const PACOTES_SETOR5_ANTIGOS = [
  "RAM-025",
  "RAM-026",
  "RAM-027",
  "RAM-028",
  "RAM-029",
  "RAM-030",
  "RAM-036",
];

export function migrarTrocaSetor5() {
  if (typeof localStorage === "undefined") return false;
  if (ler(CHAVE_TROCA_SETOR5, false) === true) return false;
  const antigos = PACOTES_SETOR5_ANTIGOS;
  salvarResolvidos(new Set([...lerResolvidos()].filter((id) => !antigos.includes(id))));
  for (const chave of [CHAVE_PISTAS, CHAVE_RESPOSTAS]) {
    const mapa = ler(chave, {});
    if (mapa && typeof mapa === "object") {
      antigos.forEach((id) => delete mapa[id]);
      escrever(chave, mapa);
    }
  }
  const estado = ler(CHAVE_PORTES, null);
  if (estado && typeof estado === "object" && estado.portoes && typeof estado.portoes === "object") {
    delete estado.portoes[4];
    delete estado.portoes[5];
    escrever(CHAVE_PORTES, estado);
  }
  escrever(CHAVE_TROCA_SETOR5, true);
  return true;
}

/* ---------------- troca do Setor 06 ---------------- */

/**
 * O Setor 06 antigo (RAM-031..036) saiu e deu lugar ao RAM-513..524. Apaga uma
 * vez por navegador o progresso dos seis e o carimbo do 06. O carimbo do 05,
 * que conta as 12h, fica.
 */
export const CHAVE_TROCA_SETOR6 = "ram.troca.setor6.v1";
export const PACOTES_SETOR6_ANTIGOS = ["RAM-031", "RAM-032", "RAM-033", "RAM-034", "RAM-035", "RAM-036"];

export function migrarTrocaSetor6() {
  if (typeof localStorage === "undefined") return false;
  if (ler(CHAVE_TROCA_SETOR6, false) === true) return false;
  const antigos = PACOTES_SETOR6_ANTIGOS;
  salvarResolvidos(new Set([...lerResolvidos()].filter((id) => !antigos.includes(id))));
  for (const chave of [CHAVE_PISTAS, CHAVE_RESPOSTAS]) {
    const mapa = ler(chave, {});
    if (mapa && typeof mapa === "object") {
      antigos.forEach((id) => delete mapa[id]);
      escrever(chave, mapa);
    }
  }
  const estado = ler(CHAVE_PORTES, null);
  if (estado && typeof estado === "object" && estado.portoes && typeof estado.portoes === "object") {
    delete estado.portoes[6];
    escrever(CHAVE_PORTES, estado);
  }
  escrever(CHAVE_TROCA_SETOR6, true);
  return true;
}

// Roda ao carregar o módulo, antes de o Archive ler o progresso.
migrarTrocaSetor4();
migrarTrocaSetor5();
migrarTrocaSetor6();
