#!/usr/bin/env node
/**
 * Gera src/content/selos.js a partir de _gabarito/answers.json.
 *
 * O bundle publicado leva só o SHA-256 de cada resposta aceita — nunca o texto.
 * Quem abrir o DevTools encontra digests, não o gabarito.
 *
 * Rodar:  node tools/selos.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Tem que ser idêntica à de src/lib/progress.js. */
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

export function selo(valor) {
  return createHash("sha256")
    .update("RAM::ANS::" + normalizar(valor), "utf8")
    .digest("hex");
}

const respostas = JSON.parse(readFileSync(join(root, "_gabarito", "answers.json"), "utf8"));

const linhas = [];
let totalCampos = 0;

for (const [id, valor] of Object.entries(respostas)) {
  if (id.startsWith("_")) continue;

  // Pacotes sem pergunta não têm campos nem digests; a vitória é o artefato.
  if (!Array.isArray(valor) || valor.length === 0) {
    linhas.push(`  "${id}": [],`);
    continue;
  }

  // Formato de saída é SEMPRE aninhado: lista de campos, cada campo é a lista
  // de digests aceitos. Um enigma de um campo com três respostas possíveis é
  // [[d1, d2, d3]] — nunca [d1, d2, d3], que seria lido como três campos.
  const campos = Array.isArray(valor[0]) ? valor : [valor];
  const grupos = campos.map((campo) => {
    const aceitas = Array.isArray(campo) ? campo : [campo];
    totalCampos += 1;
    return `[${aceitas.map((v) => `"${selo(v)}"`).join(", ")}]`;
  });
  linhas.push(`  "${id}": [${grupos.join(", ")}],`);
}

const conteudo = `// GERADO POR tools/selos.mjs — não edite à mão.
// Cada item é a lista de campos do enigma; cada campo é a lista de digests
// aceitos. Para trocar uma resposta: edite _gabarito/answers.json e rode
// \`node tools/selos.mjs\`.
//
// ${Object.keys(respostas).filter((k) => !k.startsWith("_")).length} pacotes · ${totalCampos} campos

export const SELOS = {
${linhas.join("\n")}
};

export const PACOTES_COM_SELO = Object.keys(SELOS).length;
`;

writeFileSync(join(root, "src", "content", "selos.js"), conteudo, "utf8");

/* ---------------- recompensas cifradas ---------------- */

const { webcrypto } = await import("node:crypto");
const { subtle } = webcrypto;

const recompensas = JSON.parse(
  readFileSync(join(root, "_gabarito", "rewards.json"), "utf8")
);

function respostasDoPrimeiroCampo(id) {
  const valor = respostas[id];
  const campos = Array.isArray(valor[0]) ? valor : [valor];
  const primeiro = campos[0];
  return Array.isArray(primeiro) ? primeiro : [primeiro];
}

async function cifrar(texto, chave) {
  const raw = createHash("sha256")
    .update("RAM::REW::" + normalizar(chave), "utf8")
    .digest();
  const key = await subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(texto)
  );
  return {
    iv: Buffer.from(iv).toString("base64"),
    ct: Buffer.from(ct).toString("base64"),
  };
}

const linhasRec = [];
for (const [id, texto] of Object.entries(recompensas)) {
  const respostasCampo = respostasDoPrimeiroCampo(id);
  if (!respostasCampo.length) continue;
  const cifrados = [];
  // Uma cifra por resposta aceita: o jogador pode digitar qualquer variante e
  // ainda abrir a recompensa com a própria resposta como chave.
  for (const resposta of respostasCampo) {
    const cifrado = await cifrar(texto, resposta);
    cifrados.push(`{ iv: "${cifrado.iv}", ct: "${cifrado.ct}" }`);
  }
  linhasRec.push(`  "${id}": [${cifrados.join(", ")}],`);
}

// Respostas erradas que levam a um link: { id: { resposta: url } }.
const desvios = JSON.parse(readFileSync(join(root, "_gabarito", "desvios.json"), "utf8"));
const linhasDesvio = [];
for (const [id, mapa] of Object.entries(desvios)) {
  const itens = [];
  for (const [resposta, url] of Object.entries(mapa)) {
    const c = await cifrar(url, resposta);
    itens.push(`{ iv: "${c.iv}", ct: "${c.ct}" }`);
  }
  linhasDesvio.push(`  "${id}": [${itens.join(", ")}],`);
}

writeFileSync(
  join(root, "src", "content", "rewards.js"),
  `// GERADO POR tools/selos.mjs — não edite à mão.
// Cada recompensa é AES-GCM cifrada com a própria resposta como chave
// (RAM::REW::<resposta>. A chave não está no bundle: quem não resolveu não lê.
// ${linhasRec.length} recompensas; cada uma aceita todas as respostas do primeiro campo.

export const RECOMPENSAS = {
${linhasRec.join("\n")}
};

export const DESVIOS = {
${linhasDesvio.join("\n")}
};
`,
  "utf8"
);
console.log(`src/content/rewards.js gerado: ${linhasRec.length} recompensas cifradas`);
console.log(
  `src/content/selos.js gerado: ${Object.keys(respostas).filter((k) => !k.startsWith("_")).length} pacotes, ${totalCampos} campos`
);
