#!/usr/bin/env node
/**
 * Testes do arquivo de enigmas.
 *
 * Não é enfeite: se um selo não bater com a resposta do gabarito, o jogador
 * fica preso num enigma insolúvel e não há como saber pelo site. Este arquivo
 * é a rede de proteção.
 *
 * Rodar:  node tools/testar-enigmas.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { PUZZLES, SECTORS, puzzlesOfSector } from "../src/content/puzzles.js";
import { SELOS } from "../src/content/selos.js";
import { DOSSIES } from "../src/content/dossies.js";
import { RECOMPENSAS } from "../src/content/rewards.js";
import { RELATORIO } from "../src/content/relatorio.js";
import { RELATORIO_RESUMIDO } from "../src/content/relatorio-resumido.js";
import { EOS, TOTAL_EO } from "../src/content/eo.js";
import { SELOS_EO, EOS_COM_SELO } from "../src/content/selos-eo.js";
import { conferirEo, conferirEoItem } from "../src/lib/eo.js";
import { capituloLiberado, capitulosLiberados } from "../src/lib/relatorio.js";
import {
  ABERTURA_SETOR5_EM,
  GATE_SETOR6_MS,
  PACOTES_POR_SETOR,
  PACOTES_SETOR5,
  pacotesDoSetor,
  gateDoSetor,
  restanteAberturaSetor5,
  restanteDePortao,
} from "../src/lib/setores.js";
import { conferir, senhaSetor3Valida, senhaSetor4Valida, PERGUNTA_SETOR4, setorDesbloqueado, setorLiberado, setorConcluido, resolvidosNoSetor, restanteSetor, migrarTrocaSetor4, CHAVE_TROCA_SETOR4, migrarTrocaSetor5, CHAVE_TROCA_SETOR5, pacoteAnterior, pacoteDesbloqueado } from "../src/lib/progress.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const respostas = JSON.parse(
  readFileSync(join(root, "_gabarito", "answers.json"), "utf8")
);

let falhas = 0;
let ok = 0;

function teste(nome, condicao, extra = "") {
  if (condicao) {
    ok += 1;
  } else {
    falhas += 1;
    console.log(`  ✗ ${nome}${extra ? " — " + extra : ""}`);
  }
}

function normalizar(valor) {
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

const digest = async (valor) => {
  const { createHash } = await import("node:crypto");
  return createHash("sha256")
    .update("RAM::ANS::" + normalizar(valor), "utf8")
    .digest("hex");
};

const SEM_PISTA = [515, 516, 517, 518, 521, 522, 523, 524].map((n) => `RAM-${n}`);
const pistasEsperadas = (id) => (id === "RAM-511" ? 4 : SEM_PISTA.includes(id) ? 0 : 3);

console.log("\nESTRUTURA");
teste("54 pacotes", PUZZLES.length === 54, `achei ${PUZZLES.length}`);
teste("6 setores", SECTORS.length === 6);
teste(
  "24 pacotes no setor 05 e 6 em cada outro setor",
  SECTORS.every((s) => puzzlesOfSector(s.n).length === pacotesDoSetor(s.n)) &&
    puzzlesOfSector(5).length === PACOTES_SETOR5 &&
    SECTORS.filter((s) => s.n !== 5).every((s) => puzzlesOfSector(s.n).length === PACOTES_POR_SETOR),
  SECTORS.map((s) => puzzlesOfSector(s.n).length).join("/")
);
teste(
  "setor 05 se chama O Pesadelo de uma Sonhadora",
  SECTORS.find((s) => s.n === 5).name === "O Pesadelo de uma Sonhadora"
);
teste("ids únicos", new Set(PUZZLES.map((p) => p.id)).size === PUZZLES.length);
teste(
  "tiers válidos (1-5)",
  PUZZLES.every((p) => p.tier >= 1 && p.tier <= 5)
);
teste(
  "dificuldade não decresce dentro do setor",
  SECTORS.every((s) => {
    const tiers = puzzlesOfSector(s.n).map((p) => p.tier);
    return tiers.every((t, i) => i === 0 || t >= tiers[i - 1]);
  })
);
teste(
  "todo pacote tem 3 pistas (o RAM-511 tem 4; os Sem Dica e os de senha, nenhuma)",
  PUZZLES.every((p) => Array.isArray(p.hints) && p.hints.length === pistasEsperadas(p.id)),
  PUZZLES.filter((p) => p.hints?.length !== pistasEsperadas(p.id)).map((p) => p.id).join(",")
);
const recompensasClaras = JSON.parse(
  readFileSync(join(root, "_gabarito", "rewards.json"), "utf8")
);
teste(
  "todo pacote tem recompensa ou dispensa",
  PUZZLES.every((p) => p.semRecompensa || (recompensasClaras[p.id] ?? "").length > 10)
);
teste(
  "recompensa em texto puro não está no código-fonte",
  PUZZLES.every((p) => p.reward === undefined)
);
teste(
  "todo dossiê citado existe",
  PUZZLES.every((p) =>
    (p.artifacts ?? [])
      .filter((a) => a.k === "doc")
      .every((a) => DOSSIES.some((d) => d.id === a.id))
  )
);

console.log("\nSELOS");
teste("todo pacote tem selo", PUZZLES.every((p) => SELOS[p.id]));
teste(
  "número de campos bate",
  PUZZLES.every((p) => SELOS[p.id] && SELOS[p.id].length === p.fields.length),
  PUZZLES
    .filter((p) => SELOS[p.id] && SELOS[p.id].length !== p.fields.length)
    .map((p) => `${p.id}: ${SELOS[p.id].length}≠${p.fields.length}`)
    .join(" ")
);

console.log("\nRESPOSTAS DO GABARITO");
for (const p of PUZZLES) {
  const gab = respostas[p.id];
  if (!gab) {
    teste(`${p.id} tem gabarito`, false);
    continue;
  }
  teste(`${p.id} estrutura do gabarito`, Array.isArray(gab));

  if (p.fields.length === 0) {
    teste(`${p.id} sem campos não tem respostas`, gab.length === 0);
    continue;
  }

  const campos = Array.isArray(gab[0]) ? gab : [gab];
  teste(`${p.id} campos do gabarito = campos do enigma`, campos.length === p.fields.length);

  for (let i = 0; i < campos.length; i += 1) {
    const aceitas = Array.isArray(campos[i]) ? campos[i] : [campos[i]];
    for (const tentativa of aceitas) {
      const d = await digest(tentativa);
      teste(
        `${p.id} campo ${i + 1} aceita "${tentativa}"`,
        SELOS[p.id][i]?.includes(d)
      );
    }
  }
}

console.log("\nRECUSAS (não pode passar)");
const recusas = [
  ["RAM-001", ["cartaz", "carta", "entrega"]],
  ["RAM-005", ["44", "46", "101101"]],
  ["RAM-013", ["iselin", "aish", "asha"]],
  ["RAM-019", ["magnus", "5", "mater"]],
  ["RAM-020", ["profanidade", "borboleta", "somos feitos de profanidade"]],
  ["RAM-021", ["2", "sacrificados", "os sacrificios"]],
  ["RAM-022", ["7714", "magnus mater", "luna"]],
  ["RAM-023", ["profanidade", "fynadiel", "filmadora"]],
  ["RAM-024", ["aisha", "eris", "fortuna"]],
  ["RAM-502", ["Desi", "Tina Okafor"]],
  ["RAM-504", ["A criatura primordial", "Vazio", "Ele"]],
  ["RAM-508", ["14 bilhões de anos", "13,8 bilhões de anos", "50 000 anos"]],
  ["RAM-509", ["Andar 7", "Andar 51", "Elevador"]],
  ["RAM-512", ["Brahms", "Canção de ninar", "Chopin op. 24", "Glazunov op. 24", "Rêverie op. 24"]],
  ["RAM-515", ["Israel"]],
  ["RAM-519", ["Luna Mater", "Eris Fortuna"]],
  ["RAM-520", ["Marina", "Helena", "Dalila"]],
  ["RAM-521", ["RAM-042"]],
  ["RAM-032", ["33", "32", "195"]],
  ["RAM-036", ["cartaz", "5864"]],
];
for (const [id, tentativas] of recusas) {
  for (const t of tentativas) {
    const d = await digest(t);
    const campos = SELOS[id];
    const passaria = campos.some((campo) => campo.includes(d));
    teste(`${id} recusa "${t}"`, !passaria);
  }
}

console.log("\nSETOR 04 NOVO — RESPOSTAS E DICAS DO PACOTE");
const gabSetor4 = JSON.parse(
  readFileSync(join(root, "_gabarito", "setor04", "gabarito.json"), "utf8")
);
for (const [id, g] of Object.entries(gabSetor4)) {
  const p = PUZZLES.find((x) => x.id === id);
  teste(`${id} tem um campo`, p?.fields.length === 1 && SELOS[id]?.length === 1);
  teste(`${id} pergunta igual ao pacote`, p?.fields[0] === g.pergunta, p?.fields[0]);
  teste(`${id} título igual ao pacote`, p?.title === g.titulo, p?.title);
  teste(`${id} dicas exatas do pacote`, JSON.stringify(p?.hints) === JSON.stringify(g.dicas));
  teste(`${id} aceita "${g.resposta}"`, SELOS[id]?.[0].includes(await digest(g.resposta)));
}
for (const [id, v] of [["RAM-021", "ossacrificantes"], ["RAM-021", "OS SACRIFICANTES"], ["RAM-024", "erisfortuna"], ["RAM-024", "ERIS FORTUNA"]]) {
  teste(`${id} aceita "${v}"`, SELOS[id][0].includes(await digest(v)));
}
const segredosSetor4 = ["magnus mater", "profanidade primordial", "sacrificantes", "luna mater", "fynnadiel", "eris fortuna", "borboleta"];
for (const nome of ["andar51.txt", "livro.txt", "protocolo.txt"]) {
  const txt = readFileSync(join(root, "public", "arquivos", "s4", nome), "utf8").toLowerCase();
  teste(`s4/${nome} não traz resposta em texto`, segredosSetor4.every((x) => !txt.includes(x)));
}
teste(
  "gabarito do setor 04 não vai para public",
  !existsSync(join(root, "public", "arquivos", "s4", "gabarito.json")) &&
    !existsSync(join(root, "public", "arquivos", "s4", "gerar.py"))
);

console.log("\nSETOR 05 — RAM-501..524");
{
  const s5 = puzzlesOfSector(5);
  teste(
    "setor 05 tem os 24 pacotes RAM-501 a RAM-524 em ordem",
    s5.length === 24 && s5.every((p, i) => p.id === `RAM-${501 + i}`)
  );
  teste(
    "sem recompensa: 501, 517, 518, 519 e as quatro senhas",
    s5.filter((p) => p.semRecompensa).map((p) => p.id.slice(4)).join() === "501,517,518,519,521,522,523,524"
  );
  teste(
    "RAM-510 tem quatro campos e os demais um",
    s5.find((p) => p.id === "RAM-510").fields.length === 4 &&
      s5.filter((p) => p.id !== "RAM-510").every((p) => p.fields.length === 1)
  );
  teste("RAM-501 não tem artefato", s5[0].artifacts.length === 0);
  const aceitas = [
    ["RAM-501", "Ahoy Hoy"], ["RAM-502", "Desi Guinevere"], ["RAM-503", "Lynnus Philliard"],
    ["RAM-504", "Você"], ["RAM-505", "SQ-012"], ["RAM-506", "Fynnadiel Dierno"],
    ["RAM-507", "Darci Hirchien"], ["RAM-508", "14,7 bilhões de anos"],
    ["RAM-509", "Andar 11"], ["RAM-511", "A Crisálida"], ["RAM-512", "Aleksandr Scriabin op. 24"],
    ["RAM-513", "manutencao"], ["RAM-514", "Desi Carballo"], ["RAM-515", "Reino  de Ilhadium"], ["RAM-516", "18,44"],
    ["RAM-517", "563940"], ["RAM-518", "Babilônia"], ["RAM-519", "Luna Fortuna"], ["RAM-520", "Sirena"],
    ["RAM-521", "RAM-041"], ["RAM-522", "YT4-133"], ["RAM-523", "GIT-249"], ["RAM-524", "VVV-001"],
  ];
  for (const [id, v] of aceitas) {
    teste(`${id} aceita "${v}"`, (await conferir(id, [v])).ok === true);
  }
  teste(
    "RAM-510 aceita as quatro espécies",
    (await conferir("RAM-510", ["Narcissus pseudonarcissus", "Portulaca grandiflora", "Schlumbergera truncata", "Phalaenopsis hybrida"])).ok === true
  );
  teste(
    "RAM-510 recusa a espécie-armadilha",
    (await conferir("RAM-510", ["Narcissus pseudonarcissus", "Portulaca grandiflora", "Schlumbergera russelliana", "Phalaenopsis hybrida"])).ok === false
  );
}

console.log("\nCASO OBRIGATÓRIO — SELO FINAL (RAM-036)");
const chaves = ["kali", "Heraclião", "Parassonia", "Luna Mater", "A Crisálida", "2782"];
for (let i = 0; i < chaves.length; i += 1) {
  teste(`chave ${i + 1} = ${chaves[i]}`, SELOS["RAM-036"][i].includes(await digest(chaves[i])));
}

console.log("\nRAM-011 — ARMÁRIO ORIGINAL");
const ram011 = PUZZLES.find((p) => p.id === "RAM-011");
teste(
  "RAM-011: armário com os quatro nomes originais",
  ram011.artifacts[0].v === "Rutherfórdio\nMendelévio\nOganessônio\nHólmio"
);
teste("RAM-011: resposta continua Paradoxo", SELOS["RAM-011"][0].includes(await digest("Paradoxo")));

console.log("\nMOTOR — todos os campos precisam bater");
const vazio24 = await conferir("RAM-024", [""]);
teste("RAM-024 vazio não passa", vazio24.ok === false && vazio24.erros.includes(0));
const errada24 = await conferir("RAM-024", ["Aisha"]);
teste("RAM-024 errado não passa", errada24.ok === false);
const certa24 = await conferir("RAM-024", ["Eris Fortuna"]);
teste("RAM-024 certo passa", certa24.ok === true);

const seloParcial = await conferir("RAM-036", ["kali", "Heraclião", "Parassonia", "Luna Mater", "A Crisálida", ""]);
teste("selo final incompleto não passa", seloParcial.ok === false);

const seloOk = await conferir("RAM-036", ["kali", "Heraclião", "Parassonia", "Luna Mater", "A Crisálida", "2782"]);
teste("selo final recusa a chave antiga 7714", (await conferir("RAM-036", ["kali", "Heraclião", "Parassonia", "7714", "A Crisálida", "2782"])).ok === false);
teste("selo final recusa a chave antiga marfim", (await conferir("RAM-036", ["kali", "Heraclião", "Parassonia", "Luna Mater", "marfim", "2782"])).ok === false);
teste("selo final completo passa", seloOk.ok === true);

const caixa = await conferir("RAM-001", ["  KALI  "]);
teste("normalização na entrada (caixa e espaço)", caixa.ok === true);

const coordenadas = await conferir("RAM-014", ["X:-5281 Y:66 Z:3251"]);
teste("RAM-014 aceita coordenadas com sinal negativo", coordenadas.ok === true);
const coordenadasSemRotulo = await conferir("RAM-014", ["-5281 66 3251"]);
teste("RAM-014 aceita coordenadas sem rótulos", coordenadasSemRotulo.ok === true);

console.log("\nSETOR 03 — RESPOSTAS NOVAS");
for (const [id, valor] of [
  ["RAM-013", "Cosmo Nogueira Leite"],
  ["RAM-015", "Parassonia"],
  ["RAM-015", "Parasomnie"],
  ["RAM-016", "51:20"],
  ["RAM-018", "Amalgáma"],
]) {
  const r = await conferir(id, [valor]);
  teste(`${id} aceita "${valor}"`, r.ok === true);
}

console.log("\nRECOMPENSAS CIFRADAS (AES-GCM)");
const { webcrypto: wc } = await import("node:crypto");

function primeiraResposta(id) {
  const valor = respostas[id];
  const campos = Array.isArray(valor[0]) ? valor : [valor];
  const primeiro = campos[0];
  return Array.isArray(primeiro) ? primeiro[0] : primeiro;
}

async function decifrar(id, resposta) {
  const c = RECOMPENSAS[id];
  if (!c) return null;
  const bruto = await wc.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("RAM::REW::" + normalizar(resposta))
  );
  const chave = await wc.subtle.importKey("raw", bruto, "AES-GCM", false, ["decrypt"]);
  const b64 = (s) => Uint8Array.from(Buffer.from(s, "base64"));
  for (const cifrada of Array.isArray(c) ? c : [c]) {
    try {
      const claro = await wc.subtle.decrypt(
        { name: "AES-GCM", iv: b64(cifrada.iv) },
        chave,
        b64(cifrada.ct)
      );
      return new TextDecoder().decode(claro);
    } catch {
      /* tenta a próxima variante */
    }
  }
  return null;
}

for (const p of PUZZLES) {
  if (p.semRecompensa) {
    teste(`${p.id} não tem recompensa cifrada`, !RECOMPENSAS[p.id]);
    continue;
  }
  teste(`recompensa ${p.id} existe`, !!RECOMPENSAS[p.id]);
  const texto = await decifrar(p.id, primeiraResposta(p.id));
  teste(`${p.id} decifra com a resposta certa`, texto === recompensasClaras[p.id]);
  const errado = await decifrar(p.id, "chute-errado").catch(() => null);
  teste(`${p.id} não decifra com resposta errada`, errado === null);
}

console.log("\nDESVIO DO RAM-515");
{
  const { abrirDesvio } = await import("../src/lib/reward.js");
  teste("Israel abre o vídeo", String(await abrirDesvio("RAM-515", " israel ")).includes("ZUHpUXlsvbI"));
  teste("outra resposta errada não abre nada", (await abrirDesvio("RAM-515", "Portugal")) === null);
  const fontes = ["puzzles.js", "rewards.js", "selos.js"].map((f) => readFileSync(join(root, "src", "content", f), "utf8")).join("");
  teste("links e senhas não estão no código", ["ZUHpUXlsvbI", "hl5ffP5eFDA", "F10VPrF6eTI", "RAM-041", "YT4-133", "GIT-249", "VVV-001"].every((x) => !fontes.includes(x)));
}

console.log("\nVARIANTES DE RESPOSTA (recompensa)");
const variantesRec = [
  ["RAM-001", "Kali Minerva"],
  ["RAM-002", "um sonho"],
  ["RAM-005", "Violetta Carmine"],
  ["RAM-005", "Dra. Carmine"],
  ["RAM-006", "Kali 2"],
  ["RAM-006", "kali2"],
];
for (const [id, v] of variantesRec) {
  const texto = await decifrar(id, v);
  teste(`${id} decifra com variante "${v}"`, !!texto);
}

console.log("\nPORTÃO ENTRE SETORES");
const T0 = Date.parse("2026-11-29T17:00:00-03:00");
teste("portão do setor 06 é 12h", GATE_SETOR6_MS === 12 * 60 * 60 * 1000, `${GATE_SETOR6_MS}`);
teste(
  "setor 05 tem 24 pacotes e os outros 6",
  PACOTES_SETOR5 === 24 && PACOTES_POR_SETOR === 6 && pacotesDoSetor(5) === 24 && pacotesDoSetor(4) === 6
);
teste(
  "setores 01 a 04 liberam o próximo na hora",
  gateDoSetor(1) === 0 && gateDoSetor(2) === 0 && gateDoSetor(3) === 0 && gateDoSetor(4) === 0
);
teste("setor 05 espera 12h para liberar o 06", gateDoSetor(5) === GATE_SETOR6_MS);
teste(
  "portão do setor 03 não conta espera",
  restanteDePortao({ concluidoEm: T0 }, T0, gateDoSetor(3)) === 0
);
teste(
  "portão recém-concluído do setor 05 conta 12h",
  restanteDePortao({ concluidoEm: T0 }, T0, gateDoSetor(5)) === GATE_SETOR6_MS
);
teste(
  "portão do 05 a 1s do fim ainda bloqueia",
  restanteDePortao({ concluidoEm: T0 }, T0 + GATE_SETOR6_MS - 1000, gateDoSetor(5)) === 1000
);
teste(
  "portão do 05 vencido libera",
  restanteDePortao({ concluidoEm: T0 }, T0 + GATE_SETOR6_MS, gateDoSetor(5)) === 0
);
teste("sem carimbo não bloqueia", restanteDePortao(null, T0) === 0);
teste(
  "abertura global do setor 05: 8 horas",
  restanteAberturaSetor5(ABERTURA_SETOR5_EM - 8 * 60 * 60 * 1000) === 8 * 60 * 60 * 1000 &&
    restanteAberturaSetor5(ABERTURA_SETOR5_EM - 1000) === 1000 &&
    restanteAberturaSetor5(ABERTURA_SETOR5_EM) === 0 &&
    restanteAberturaSetor5(ABERTURA_SETOR5_EM + 60000) === 0
);

const ateSetor4 = new Set(PUZZLES.filter((p) => p.sector <= 4).map((p) => p.id));
const eoSeis = new Set(["EO-01", "EO-02", "EO-03", "EO-04", "EO-05", "EO-06"]);
teste(
  "setor 05 não abre antes da hora marcada, mesmo com 04 e EO completos",
  !setorLiberado(ateSetor4, 5, ABERTURA_SETOR5_EM - 1000, eoSeis)
);
teste(
  "setor 05 exige os seis EO",
  !setorLiberado(ateSetor4, 5, ABERTURA_SETOR5_EM, new Set()) &&
    !setorLiberado(ateSetor4, 5, ABERTURA_SETOR5_EM) &&
    !setorLiberado(ateSetor4, 5, ABERTURA_SETOR5_EM, new Set(["EO-01", "EO-02", "EO-03"]))
);
teste(
  "setor 05 abre na hora marcada com 04 completo e os seis EO",
  setorLiberado(ateSetor4, 5, ABERTURA_SETOR5_EM, eoSeis)
);
teste(
  "setor 05 não abre sem o 04 completo mesmo depois das 8h",
  !setorLiberado(new Set(), 5, ABERTURA_SETOR5_EM, eoSeis)
);
teste("setor 04 não exige EO", setorLiberado(ateSetor4, 4, T0, new Set()));

{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  const ate5 = new Set(PUZZLES.filter((p) => p.sector <= 5).map((p) => p.id));
  mem.set("ram.setores.v1", JSON.stringify({ v: 1, portoes: { 5: { concluidoEm: T0 } } }));
  const dozeH = 12 * 60 * 60 * 1000;
  teste("setor 05 completo conta 24 de 24", setorConcluido(ate5, 5) && resolvidosNoSetor(ate5, 5) === 24);
  teste(
    "setor 06 espera 12h depois do 05",
    restanteSetor(ate5, 6, T0 + dozeH - 1000) === 1000 &&
      !setorLiberado(ate5, 6, T0 + dozeH - 1000, eoSeis)
  );
  teste("setor 06 abre depois das 12h", setorLiberado(ate5, 6, T0 + dozeH, eoSeis));
  const antigos = new Set([...ate5].filter((id) => !/RAM-5(1[3-9]|2)/.test(id)));
  teste("quem fechou os 12 antigos não perde o setor 06", antigos.size === ate5.size - 12 && !setorConcluido(antigos, 5) && setorLiberado(antigos, 6, T0 + dozeH, eoSeis));
  mem.clear();
  teste("jogador novo precisa dos 24", !setorLiberado(antigos, 6, T0 + dozeH, eoSeis));
  delete globalThis.localStorage;
}

console.log("\nNOME DOS SETORES");
const S1 = new Set(["RAM-001", "RAM-002", "RAM-003", "RAM-004", "RAM-005", "RAM-006"]);
teste("setor 01 nasce com nome visível", setorDesbloqueado(new Set(), 1));
teste("setor 02 fica oculto com o anterior incompleto", !setorDesbloqueado(new Set(["RAM-001"]), 2));
teste("setor 02 mostra o nome com o anterior completo", setorDesbloqueado(S1, 2));
teste("setor 03 continua oculto", !setorDesbloqueado(S1, 3));

console.log("\nCADEIA DENTRO DO SETOR");
const ram001 = PUZZLES.find((p) => p.id === "RAM-001");
const ram002 = PUZZLES.find((p) => p.id === "RAM-002");
const ram003 = PUZZLES.find((p) => p.id === "RAM-003");
teste("RAM-001 é o primeiro do setor 01", pacoteAnterior(ram001) === null);
teste("RAM-002 anterior é RAM-001", pacoteAnterior(ram002)?.id === "RAM-001");
teste("RAM-003 anterior é RAM-002", pacoteAnterior(ram003)?.id === "RAM-002");
teste("RAM-003 bloqueado sem RAM-002", !pacoteDesbloqueado(new Set(["RAM-001"]), ram003));
teste("RAM-003 abre com RAM-002", pacoteDesbloqueado(new Set(["RAM-002"]), ram003));
teste("primeiro pacote do setor nasce aberto", pacoteDesbloqueado(new Set(), ram001));

console.log("\nACESSO DO SETOR 03");
teste("senha do setor 03 aceita o nome", senhaSetor3Valida("Carlito Pascoal"));
teste("senha aceita sem caixa", senhaSetor3Valida("carlito pascoal"));
teste("senha anterior é recusada", !senhaSetor3Valida("Hildebrando Pascoal"));
teste("senha errada é recusada", !senhaSetor3Valida("Carlito Pascoal 2"));

console.log("\nACESSO DO SETOR 04");
teste("senha do setor 04 aceita a frase", senhaSetor4Valida("Obrigada Carlito"));
teste("senha do setor 04 aceita sem caixa e com espaço", senhaSetor4Valida("  obrigada carlito  "));
teste("senha do setor 04 recusa variação", !senhaSetor4Valida("Obrigado Carlito"));
teste("pergunta do setor 04 é a da Oribela", PERGUNTA_SETOR4 === "Qual a última frase que a Oribela fala no vídeo dela?");
teste("setor 04 não espera portão de 12 horas", gateDoSetor(3) === 0);

console.log("\nSETOR 04 SEM ESPERA DEPOIS DA SENHA");
{
  const progresso = readFileSync(join(root, "src", "lib", "progress.js"), "utf8");
  const archive = readFileSync(join(root, "src", "components", "Archive.jsx"), "utf8");
  teste("não existe mais espera de 12h no progresso", !/ESPERA_SETOR4_MS|restanteEsperaSetor4|salvarEsperaSetor4|lerEsperaSetor4|ram\.espera\.setor4/.test(progresso));
  teste("Archive não tem contador de espera do setor 04", !/espera4|esperaS4/.test(archive));
  teste(
    "senha do setor 04 libera direto",
    /const liberarSetor4 = useCallback\(\(\) => \{\s*setAcesso4\(true\);\s*salvarAcessoSetor4\(\);\s*\}, \[\]\);/.test(archive)
  );
  teste("a espera de 12h do setor 04 saiu do README", !/setor 04[^.\n]*(12 ?h|12 horas)|(12 ?h|12 horas)[^.\n]*setor 04/i.test(readFileSync(join(root, "README.md"), "utf8")));
  let ok = true;
  try { senhaSetor4Valida("Obrigada Carlito"); } catch { ok = false; }
  teste("senha do setor 04 continua válida", ok);
}

console.log("\nENIGMAS DO JOGO (EO) — SEM ESPERA");
{
  const progresso = readFileSync(join(root, "src", "lib", "progress.js"), "utf8");
  const fonte = readFileSync(join(root, "src", "components", "Archive.jsx"), "utf8");
  const css = readFileSync(join(root, "src", "styles", "global.css"), "utf8");
  const readme = readFileSync(join(root, "README.md"), "utf8");
  teste(
    "não existe mais espera dos EO no progresso",
    !/ESPERA_EO_MS|restanteEsperaEo|setor4ConcluidoEm/.test(progresso)
  );
  teste(
    "Archive não tem contador da espera dos EO",
    !/eoEsperaAtiva|eoRestante|espera-setor4|espera-eo|24 horas/.test(fonte)
  );
  teste("o CSS da espera dos EO saiu", !/\.espera-setor4|\.espera-eo/.test(css));
  teste(
    "download e selos EO aparecem juntos ao concluir o Setor 04",
    /<DownloadJogo \/>\s*<EnigmasSetor4 onResolvido={liberarEo} \/>/.test(fonte)
  );
  teste(
    "README não fala mais de 24h para os EO",
    !/24 horas|ESPERA_EO_MS|restanteEsperaEo/.test(readme)
  );
}

console.log("\nTROCA DO SETOR 04 — PROGRESSO ANTIGO");
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  mem.set("ram.solved.v3", JSON.stringify(["RAM-018", "RAM-019", "RAM-024", "RAM-025"]));
  mem.set("ram.pistas.v1", JSON.stringify({ "RAM-020": 2, "RAM-010": 1 }));
  mem.set("ram.respostas.v1", JSON.stringify({ "RAM-024": ["Aisha"], "RAM-001": ["kali"] }));
  mem.set("ram.setores.v1", JSON.stringify({ v: 1, portoes: { 4: { concluidoEm: T0 } } }));
  mem.set("ram.eo.resolvidos.v1", JSON.stringify(["EO-01"]));
  teste("migração roda na primeira vez", migrarTrocaSetor4() === true);
  const solved = JSON.parse(mem.get("ram.solved.v3"));
  teste("apaga só RAM-019 a 024 dos resolvidos", JSON.stringify(solved) === JSON.stringify(["RAM-018", "RAM-025"]));
  teste("apaga pistas do setor 04 e mantém as outras", JSON.stringify(JSON.parse(mem.get("ram.pistas.v1"))) === JSON.stringify({ "RAM-010": 1 }));
  teste("apaga respostas do setor 04 e mantém as outras", JSON.stringify(JSON.parse(mem.get("ram.respostas.v1"))) === JSON.stringify({ "RAM-001": ["kali"] }));
  teste("carimbo do setor e EO ficam", mem.get("ram.setores.v1").includes(String(T0)) && mem.get("ram.eo.resolvidos.v1").includes("EO-01"));
  teste("marca a troca", mem.get(CHAVE_TROCA_SETOR4) === "true");
  mem.set("ram.solved.v3", JSON.stringify(["RAM-019"]));
  teste("não roda de novo", migrarTrocaSetor4() === false && mem.get("ram.solved.v3") === JSON.stringify(["RAM-019"]));
  delete globalThis.localStorage;
}

console.log("\nTROCA DO SETOR 05 — PROGRESSO ANTIGO");
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  mem.set("ram.solved.v3", JSON.stringify(["RAM-018", "RAM-024", "RAM-029", "RAM-036", "RAM-501"]));
  mem.set("ram.pistas.v1", JSON.stringify({ "RAM-026": 2, "RAM-010": 1 }));
  mem.set("ram.respostas.v1", JSON.stringify({ "RAM-025": ["cigarra"], "RAM-001": ["kali"] }));
  mem.set("ram.setores.v1", JSON.stringify({ v: 1, portoes: { 4: { concluidoEm: T0 }, 5: { concluidoEm: T0 } } }));
  mem.set("ram.eo.resolvidos.v1", JSON.stringify(["EO-01"]));
  teste("migração do setor 05 roda na primeira vez", migrarTrocaSetor5() === true);
  const solved = JSON.parse(mem.get("ram.solved.v3"));
  teste(
    "apaga RAM-025 a 030 e o RAM-036 dos resolvidos",
    JSON.stringify(solved) === JSON.stringify(["RAM-018", "RAM-024", "RAM-501"])
  );
  teste(
    "apaga pistas e respostas antigas do setor 05",
    JSON.stringify(JSON.parse(mem.get("ram.pistas.v1"))) === JSON.stringify({ "RAM-010": 1 }) &&
      JSON.stringify(JSON.parse(mem.get("ram.respostas.v1"))) === JSON.stringify({ "RAM-001": ["kali"] })
  );
  teste(
    "limpa os carimbos dos setores 04 e 05 (timer novo vale do zero)",
    JSON.stringify(JSON.parse(mem.get("ram.setores.v1")).portoes) === JSON.stringify({}) &&
      mem.get("ram.setores.v1").includes('"v":1')
  );
  teste("EO ficam", mem.get("ram.eo.resolvidos.v1").includes("EO-01"));
  teste("marca a troca do setor 05", mem.get(CHAVE_TROCA_SETOR5) === "true");
  mem.set("ram.solved.v3", JSON.stringify(["RAM-025"]));
  teste(
    "não roda de novo",
    migrarTrocaSetor5() === false && mem.get("ram.solved.v3") === JSON.stringify(["RAM-025"])
  );
  delete globalThis.localStorage;
}

console.log("\nNORMALIZAÇÃO");
teste("caixa e espaço", normalizar("  AISHA ") === "aisha");
teste("acento", normalizar("três") === "tres");
teste("pontuação", normalizar("T.U.R.") === "tur");
teste("separador decimal", normalizar("32,5") === normalizar("32.5"));

console.log("\nARTEFATOS DECLARADOS");
const faltando = [];
for (const p of PUZZLES) {
  for (const a of p.artifacts ?? []) {
    const checar = (src) => {
      if (!src?.startsWith("/arquivos/")) return;
      const arquivo = join(root, "public", src.replace("/arquivos/", "arquivos/"));
      try {
        readFileSync(arquivo);
      } catch {
        faltando.push(`${p.id} → ${src}`);
      }
    };
    if (["audio", "image", "file", "video"].includes(a.k)) checar(a.src);
    if (a.k === "songs") {
      for (const t of a.tracks ?? []) {
        checar(t.src);
      }
    }
  }
}
teste("todo artefato existe em public/", faltando.length === 0, faltando.join(" "));

console.log("\nDICAS DO AUTOR — SETOR 03");
const dicasExatas = {
  "RAM-013": [
    "A sequência de número é um unix timestamp",
    "G1 se refere ao site G1.",
    "As informações que o livro pedia eram reportagens do G1 da época que o timestamp mostrava. A reportagem foi editada em 1378124820.",
  ],
  "RAM-015": [
    "Fale como o dup.",
    "Talvez você tenha que mudar a ordem das palavras",
    "Procure sobre Out Guess no google",
  ],
  "RAM-016": [
    "É um código morse, mas estranho.",
    "Esse código está invertido.",
    "Parece algo bíblico e esperançoso.",
  ],
};
for (const [id, hints] of Object.entries(dicasExatas)) {
  const p = PUZZLES.find((x) => x.id === id);
  teste(
    `${id} mantém as dicas exatas do autor`,
    JSON.stringify(p?.hints) === JSON.stringify(hints),
    JSON.stringify(p?.hints)
  );
}

console.log("\nRAM-016 — SINAL NA ANTENA");
const ram016 = PUZZLES.find((p) => p.id === "RAM-016");
teste("RAM-016 só tem a pergunta, sem minigame embutido", Array.isArray(ram016?.artifacts) && ram016.artifacts.length === 0);
const antena = readFileSync(join(root, "src", "components", "Antena.jsx"), "utf8");
teste(
  "Antena concentra a sintonia e o Morse",
  antena.includes("SintoniaProva") && antena.includes("MorseAudio") && antena.includes("FRASE")
);

console.log("\nJOGO DE NAVEGADOR REMOVIDO");
teste(
  "componente Labirinto saiu",
  !existsSync(join(root, "src", "components", "Labirinto.jsx"))
);
teste(
  "jogo de navegador não é mais servido",
  !existsSync(join(root, "public", "jogos"))
);
teste(
  "CTA do labirinto saiu do Archive",
  !readFileSync(join(root, "src", "components", "Archive.jsx"), "utf8").includes("labirinto")
);
teste(
  "download do jogo continua no pós-Setor 04",
  existsSync(join(root, "src", "components", "DownloadJogo.jsx"))
);
{
  const fonteJogo = readFileSync(join(root, "src", "components", "DownloadJogo.jsx"), "utf8");
  teste(
    "download do jogo tem Windows e Linux (release v1.6)",
    fonteJogo.includes("releases/download/v1.6/DreamMaze_Setup.exe") &&
      fonteJogo.includes("releases/download/v1.6/DreamMaze_Setup_Linux.sh") &&
      fonteJogo.includes('"Baixar para Windows"') &&
      fonteJogo.includes('"Baixar para Linux"') &&
      fonteJogo.includes("Instalador v1.6 para Windows 10/11, 64 bits · 299 MB") &&
      fonteJogo.includes("Instalador v1.6 para Linux x86_64 (.sh) · 322 MB") &&
      fonteJogo.includes("download__btn--linux")
  );
}

console.log("\nVÍDEO SECRETO");
const archiveFonte = readFileSync(join(root, "src", "components", "Archive.jsx"), "utf8");
const cssFonte = readFileSync(join(root, "src", "styles", "global.css"), "utf8");
teste(
  "sessão secreta é 1af47e403c12",
  archiveFonte.includes('SESSAO_SECRETA = "1af47e403c12"')
);
teste(
  "vídeo do segredo existe",
  existsSync(join(root, "public", "videos", "oribela.mp4"))
);
teste(
  "clique triplo abre o vídeo",
  archiveFonte.includes("cliquesSessao.current >= 3") &&
    archiveFonte.includes("setVideoSecreto(true)") &&
    archiveFonte.includes('src="/videos/oribela.mp4"')
);
teste(
  "botão secreto não tem hover",
  cssFonte.includes(".ctel__code--secret") &&
    !/\.ctel__code--secret:hover/.test(cssFonte)
);

console.log("\nRELATÓRIO DE FÍSICA");
teste("componente do relatório existe", existsSync(join(root, "src", "components", "Relatorio.jsx")));
teste("relatório é narrado pela L.A.I Omega", RELATORIO.autor === "L.A.I Omega" && RELATORIO.resumo[0].includes("L.A.I Omega") && RELATORIO.secoes[0].blocos[0].v.includes("minha"));
teste("L.A.I Omega foi criada por Kali Minerva", RELATORIO.criador === "Kali Minerva" && RELATORIO.resumo.some((p) => p.includes("Kali")) && RELATORIO.ficha.some(([campo, valor]) => campo === "Criador" && valor === "Kali Minerva"));
teste("componente exibe a voz", readFileSync(join(root, "src", "components", "Relatorio.jsx"), "utf8").includes("relatorio__voz"));
teste("conteúdo do relatório tem oito capítulos", RELATORIO.secoes.length === 8);
teste("capítulos mapeiam os setores", JSON.stringify(RELATORIO.secoes.map((s) => s.setor)) === JSON.stringify([1, 1, 2, 2, 3, 4, 5, 6]));
teste("bibliografia saiu do relatório", !RELATORIO.secoes.some((s) => s.id === "fontes"));
teste("capítulo só abre com o setor concluído", capituloLiberado(RELATORIO.secoes[0], [true, false, false, false, false, false]) && !capituloLiberado(RELATORIO.secoes[2], [true, false, false, false, false, false]));
teste("setor 02 abre os capítulos III e IV", capitulosLiberados(RELATORIO.secoes, [true, true, false, false, false, false]) === 4 && !capituloLiberado(RELATORIO.secoes[4], [true, true, false, false, false, false]));
teste("build aberta libera os oito capítulos", capitulosLiberados(RELATORIO.secoes, [], true) === 8);
teste("relatório tem tabelas de cálculo", RELATORIO.secoes.some((s) => s.blocos.some((b) => b.t === "table")));
const travessoes = [];
function procurarTravessao(valor, caminho = "") {
  if (typeof valor === "string") {
    for (const marca of ["-", "—", "–"]) {
      if (valor.includes(marca)) travessoes.push(`${caminho}: ${marca}`);
    }
  } else if (Array.isArray(valor)) {
    valor.forEach((item, i) => procurarTravessao(item, `${caminho}[${i}]`));
  } else if (valor && typeof valor === "object") {
    Object.entries(valor).forEach(([chave, item]) => procurarTravessao(item, `${caminho}.${chave}`));
  }
}
procurarTravessao(RELATORIO);
teste("relatório não usa hífen nem travessão", travessoes.length === 0);
const textoRelatorio = JSON.stringify(RELATORIO).toLowerCase();
const proibidos = /\b(final|fim|termina|terminou|acaba|acabou|desfecho|climax|clímax|ultimo|último|ultima|última|morte|morre|morreu|eris|rose|purgatorio|purgatório|ancora|âncora|troca|trocar|saida|saída)\b/;
teste("relatório não fala do final", !proibidos.test(textoRelatorio));

console.log("\nRELATÓRIO SIMPLIFICADO");
{
  const antesTrav = travessoes.length;
  procurarTravessao(RELATORIO_RESUMIDO);
  teste("versão simplificada não usa hífen nem travessão", travessoes.length === antesTrav);
  const textoResumo = JSON.stringify(RELATORIO_RESUMIDO).toLowerCase();
  teste("versão simplificada não fala do final", !proibidos.test(textoResumo));
  const RS = RELATORIO_RESUMIDO;
  teste(
    "resumo em fases tem título, 6 fases e 8 capítulos",
    RS.titulo.includes("em fases") &&
      RS.titulo.includes("para quem não entende de física") &&
      RS.fases.length === 6 &&
      RS.fases.map((f) => f.setor).join(",") === "1,2,3,4,5,6" &&
      RS.fases.reduce((n, f) => n + f.capitulos.length, 0) === 8 &&
      RS.fases.map((f) => f.capitulos.map((c) => c.numero).join("+")).join(",") ===
        "I+II,III+IV,V,VI,VII,VIII"
  );
  teste(
    "resumo traz a introdução e o mapa das fases",
    RS.intro.blocos.length === 3 &&
      RS.mapa.head.join("|") === "Fase|Setor|Capítulos|O que o leitor encontra" &&
      RS.mapa.rows.length === 6 &&
      RS.mapa.rows[0][0] === "01" &&
      RS.mapa.rows[0][1] === "Setor 01"
  );
  teste(
    "resumo tem listas numeradas, com marcadores e o fecho do VIII",
    RS.fases.some((f) => f.capitulos.some((c) => c.blocos.some((b) => b.t === "ol"))) &&
      RS.fases.some((f) => f.capitulos.some((c) => c.blocos.some((b) => b.t === "list"))) &&
      RS.fecho.length === 2 &&
      RS.fecho.every((s) => s.setor === 6)
  );
  const fonteRel = readFileSync(join(root, "src", "components", "Relatorio.jsx"), "utf8");
  teste(
    "cada fase do resumo é lacrada pelo setor (e o mapa esconde fase fechada)",
    fonteRel.includes("capituloLiberado({ setor: fase.setor }, setoresConcluidos, tudoAberto)") &&
      fonteRel.includes("relatorio__fase--lacrada") &&
      fonteRel.includes('"lacrado"') &&
      fonteRel.includes("relatorio__simplesLacre")
  );
  teste(
    "relatório tem botão Simplificar e mostra a versão resumida",
    fonteRel.includes("RELATORIO_RESUMIDO") &&
      fonteRel.includes('"Simplificar"') &&
      fonteRel.includes("relatorio__simplificar") &&
      fonteRel.includes('"Ver o relatório completo"')
  );
  teste(
    "botão Simplificar aparece com o primeiro capítulo liberado",
    fonteRel.includes("const podeSimplificar = aberturaLiberada;") &&
      fonteRel.includes("{podeSimplificar && (") &&
      fonteRel.includes("aria-pressed={simplificado}")
  );
}

console.log("\nENIGMAS CRUZADOS EO");
const respostasEo = JSON.parse(
  readFileSync(join(root, "_gabarito", "answers-eo.json"), "utf8")
);
const respostasEoLimpo = Object.fromEntries(
  Object.entries(respostasEo)
    .filter(([id]) => !id.startsWith("_"))
    .map(([id, valor]) => [id, Array.isArray(valor) ? valor[0] : valor])
);

teste("seis EO", TOTAL_EO === 6 && EOS.length === 6, `achei ${EOS.length}`);
teste("seis selos EO", EOS_COM_SELO === 6 && Object.keys(SELOS_EO).length === 6);
teste(
  "cada EO tem um campo e ao menos um digest",
  EOS.every(
    (eo) =>
      Array.isArray(SELOS_EO[eo.id]) &&
      SELOS_EO[eo.id].length === 1 &&
      SELOS_EO[eo.id][0].length >= 1 &&
      SELOS_EO[eo.id][0].every((h) => /^[a-f0-9]{64}$/.test(h))
  )
);
teste(
  "EO-05 aceita duas respostas, Nosso deus e Agaleon",
  SELOS_EO["EO-05"][0].length === 2
);
teste(
  "os seis artefatos existem",
  EOS.every((eo) => eo.artefato.tipo === "texto" || existsSync(join(root, "public", eo.artefato.src.replace(/^\//, ""))))
);
teste(
  "o bloco de texto EO-06 também tem arquivo",
  existsSync(join(root, "public", "arquivos", "arq4-06.png"))
);

const todosEo = await conferirEo(respostasEoLimpo);
teste("seis respostas EO conferem", todosEo.ok && todosEo.erros.length === 0);
teste(
  "EO-05 aceita Agaleon",
  (await conferirEo({ ...respostasEoLimpo, "EO-05": "Agaleon" })).ok === true
);
teste(
  "EO-05 continua aceitando Nosso deus",
  (await conferirEo({ ...respostasEoLimpo, "EO-05": "Nosso deus" })).ok === true
);
teste(
  "EO-05 recusa resposta errada",
  (await conferirEo({ ...respostasEoLimpo, "EO-05": "Agaleao" })).ok === false
);
const comErroEo = await conferirEo({ ...respostasEoLimpo, "EO-01": "7-034" });
teste(
  "7-034 não passa em EO-01",
  !comErroEo.ok && comErroEo.erros.includes("EO-01"),
  JSON.stringify(comErroEo.erros)
);
const fontesClienteEo = [
  "src/content/eo.js",
  "src/content/selos-eo.js",
  "src/components/EnigmasSetor4.jsx",
  "src/components/DownloadJogo.jsx",
];
teste(
  "EO não altera os 54 pacotes",
  PUZZLES.length === 54 && !PUZZLES.some((p) => p.id.startsWith("EO-"))
);
teste(
  "EO não mexe no progresso dos setores",
  !/salvarResolvidos|marcarSetorConcluido|salvarSetores|setorConcluido/.test(
    readFileSync(join(root, "src", "lib", "eo.js"), "utf8")
  )
);
teste(
  "fontes novas não carregam o número proibido",
  fontesClienteEo.every((fonte) => !readFileSync(join(root, fonte), "utf8").includes("034"))
);
teste(
  "EO só aparece depois dos seis pacotes do setor 04",
  readFileSync(join(root, "src", "components", "Archive.jsx"), "utf8").includes(
    "setor.n === 4 && liberado && setorConcluido(resolvidos, 4)"
  )
);
teste(
  "setor 05 usa os EO no portão",
  readFileSync(join(root, "src", "components", "Archive.jsx"), "utf8").includes(
    "setorLiberado(resolvidos, s.n, t, eoResolvidos)"
  )
);
teste(
  "o EO avisa o Archive quando fecha",
  readFileSync(join(root, "src", "components", "EnigmasSetor4.jsx"), "utf8").includes(
    "onResolvido?.(novos)"
  ) &&
    readFileSync(join(root, "src", "components", "Archive.jsx"), "utf8").includes(
      "onResolvido={liberarEo}"
    )
);
{
  const fonte = readFileSync(join(root, "src", "components", "EnigmasSetor4.jsx"), "utf8");
  teste(
    "cada EO confirma a própria resposta e recusa dizendo Selo recusado",
    fonte.includes("conferirEoItem(eo.id, valor)") && fonte.includes('"Selo recusado."')
  );
  teste(
    "resposta conferida fica selada e não pode ser mudada",
    fonte.includes("disabled={selado}") &&
      fonte.includes("readOnly={selado}") &&
      fonte.includes("selados.has(eo.id)")
  );
  teste(
    "resposta selada é guardada para reexibir",
    fonte.includes("salvarEoRespostas(mapa)") && fonte.includes("lerEoRespostas()")
  );
  teste("selar um EO avisa o Archive na hora", fonte.includes("onResolvido?.(novos)"));
}
teste(
  "conferirEoItem aceita a resposta certa",
  (await conferirEoItem("EO-01", "The House With No Windows")) === true
);
teste(
  "conferirEoItem recusa a resposta errada",
  (await conferirEoItem("EO-01", "7-034")) === false
);

const segredosEo = [
  ...Object.entries(respostasEo)
    .filter(([id]) => !id.startsWith("_"))
    .flatMap(([, v]) => (Array.isArray(v) ? v : [v])),
  "ARQUIVISTA",
];
for (const fonte of fontesClienteEo) {
  const texto = readFileSync(join(root, fonte), "utf8");
  teste(
    `sem resposta em ${fonte}`,
    segredosEo.every((segredo) => !texto.toLowerCase().includes(segredo.toLowerCase()))
  );
}
for (const eo of EOS) {
  if (eo.artefato.tipo === "texto") continue;
  const bytes = readFileSync(join(root, "public", eo.artefato.src.replace(/^\//, "")));
  teste(
    `sem resposta em ${eo.artefato.name}`,
    segredosEo.every((segredo) => !bytes.includes(Buffer.from(segredo)))
  );
}

console.log(`\n${ok} passaram, ${falhas} falharam`);
process.exit(falhas === 0 ? 0 : 1);
