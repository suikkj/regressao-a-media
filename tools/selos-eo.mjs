#!/usr/bin/env node
/**
 * Gera src/content/selos-eo.js a partir de _gabarito/answers-eo.json.
 *
 * O bundle publicado leva só o SHA-256 de cada resposta aceita, nunca o texto.
 * O prefixo é o mesmo de tools/selos.mjs para manter a normalização idêntica.
 *
 * Rodar: node tools/selos-eo.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Tem que ser idêntica à de src/lib/progress.js e tools/selos.mjs. */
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

const respostas = JSON.parse(
  readFileSync(join(root, "_gabarito", "answers-eo.json"), "utf8")
);

const linhas = [];
for (const [id, valor] of Object.entries(respostas)) {
  if (id.startsWith("_")) continue;
  const aceitas = Array.isArray(valor) ? valor : [valor];
  linhas.push(`  "${id}": [[${aceitas.map((v) => `"${selo(v)}"`).join(", ")}]],`);
}

const conteudo = `// GERADO POR tools/selos-eo.mjs — não edite à mão.
// Cada item é a lista de campos do EO; cada campo é a lista de digests aceitos.
// Para trocar uma resposta: edite _gabarito/answers-eo.json e rode
// \`node tools/selos-eo.mjs\`.
//
// ${Object.keys(respostas).filter((k) => !k.startsWith("_")).length} EO · 6 campos

export const SELOS_EO = {
${linhas.join("\n")}
};

export const EOS_COM_SELO = Object.keys(SELOS_EO).length;
`;

writeFileSync(join(root, "src", "content", "selos-eo.js"), conteudo, "utf8");
console.log(
  `src/content/selos-eo.js gerado: ${Object.keys(respostas).filter((k) => !k.startsWith("_")).length} EO`
);
