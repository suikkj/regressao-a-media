#!/usr/bin/env node
/**
 * Gera _gabarito/SOLUCOES.md — o caminho de resolução de cada pacote.
 *
 * Este arquivo NUNCA é publicado: fica fora de public/, então não entra no
 * dist/ e a Vercel não serve. É para o autor do ARG, não para o jogador.
 *
 * Rodar:  node tools/gerar-gabarito.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { SECTORS, PUZZLES, puzzlesOfSector } from "../src/content/puzzles.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const respostas = JSON.parse(readFileSync(join(root, "_gabarito", "answers.json"), "utf8"));
const recompensas = JSON.parse(readFileSync(join(root, "_gabarito", "rewards.json"), "utf8"));

const MECANICA = {
  "RAM-001": "César +3",
  "RAM-002": "Atbash",
  "RAM-003": "Base64",
  "RAM-004": "Morse",
  "RAM-005": "Binário → decimal",
  "RAM-006": "ROT13",
  "RAM-007": "A1Z26",
  "RAM-008": "Hexadecimal → ASCII",
  "RAM-009": "Aritmética de data (dossiê d1)",
  "RAM-010": "Leitura de tabela (d7)",
  "RAM-011": "Número atômico − 13 (quatro elementos)",
  "RAM-012": "Soma (d7)",
  "RAM-013": "OSINT: timestamp Unix + reportagens do G1",
  "RAM-014": "Áudio estéreo: três trechos, três códigos de país",
  "RAM-015": "Quebra-cabeça 12×12 + esteganografia OutGuess (PPM)",
  "RAM-016": "Morse invertido + citação bíblica",
  "RAM-017": "Sequência de oito provas (sem pergunta)",
  "RAM-018": "Código de barras BC412 + cadeia externa",
  "RAM-019": "Shamir 3 de 5 (EXIF, fim do WAV, texto do PNG, ZIP no JPEG, LSB do WAV)",
  "RAM-020": "Cifra de livro nas recompensas + Vigenère (chave BORBOLETA)",
  "RAM-021": "SSTV Martin M1 em L−R + labirinto",
  "RAM-022": "Média de 40 imagens; 5 intrusas pela data de criação",
  "RAM-023": "Criptografia visual (diferença) + alfabeto de glifos",
  "RAM-024": "Letra por posição nas respostas antigas + ordem de registro",
  "RAM-501": "Porta do setor: repetir a saudação do diário",
  "RAM-502": "Pontos amarelos de 13 folhas → livro de empréstimos → iniciais em ordem de data",
  "RAM-503": "Sulco da folha anterior dá a ordem; a fita da máquina dá o nome recortado",
  "RAM-504": "Frases paralelas embaralhadas, direção de leitura pelos seres, quatro gritos",
  "RAM-505": "Cartões perfurados → BASIC → data, com cartão corrigido e projeto renomeado",
  "RAM-506": "Largura da tarja em dois documentos contra o cadastro",
  "RAM-507": "Escrita espelhada e cruzada, abreviaturas, acróstico de 13 linhas",
  "RAM-508": "Ogham de tabela trocada em 8 lascas; o nome de Darci é a chave",
  "RAM-509": "Áudio de 3 canais (X, Y, altura): 13 pisos e um ponto que para no 11",
  "RAM-510": "Diagramas florais + fichas com nomes antigos → nome aceito hoje",
  "RAM-511": "Braille quase invisível, espelhado, números = letra + 11",
  "RAM-512": "Dois grupos de pinos no cilindro; a gravação separa Scriabin de Glazunov",
  "RAM-513": "Vídeo em primeira pessoa contra a planta: só um caminho tem as mesmas curvas",
  "RAM-514": "Leitura: quem fala se apresenta",
  "RAM-515": "Tap code com linha e coluna trocadas → Babel; 10 livros → BIBLIOTECA; 8 endereços da Biblioteca de Babel, 2 caracteres cada",
  "RAM-516": "20 appids da Steam + tabela de preços; título ruim subtrai",
  "RAM-517": "Morse em duas alturas no fim do áudio → YouTube → O Rei de Amarelo, p. 56, linhas 39 e 40",
  "RAM-518": "Média das três coordenadas → ruínas da Babilônia",
  "RAM-519": "Criptografia visual de três folhas; desfazer escala 1,5 e espelho 2,0, sobrepor",
  "RAM-520": "Sete depoimentos, um mentiroso (cela 5); iniciais das frases dele",
  "RAM-521": "Senha externa",
  "RAM-522": "Senha externa",
  "RAM-523": "Senha externa",
  "RAM-524": "Senha externa",
  "RAM-031": "Subtração de anos (d5)",
  "RAM-032": "Média aritmética",
  "RAM-033": "Leitura (d1)",
  "RAM-034": "Leitura (d7)",
  "RAM-035": "Soma (d1)",
  "RAM-036": "Selo final — seis chaves de setor",
};

const linhas = [
  "# SOLUÇÕES — Projeto RAM",
  "",
  "**Não publicar.** Este arquivo fica fora de `public/`, então não entra no `dist/`.",
  "Serve para testar o jogo e para responder jogador travado.",
  "",
  "Respostas são validadas por digest: o site aceita variação de caixa, acento, espaço e pontuação.",
  "",
  `Total: **${PUZZLES.length} pacotes**, **${SECTORS.length} setores**.`,
  "",
];

for (const setor of SECTORS) {
  linhas.push(`## ${setor.code} — ${setor.name}`, "", `*${setor.intro}*`, "");
  for (const p of puzzlesOfSector(setor.n)) {
    const gab = respostas[p.id];
    const semPergunta = !Array.isArray(gab) || gab.length === 0;
    const campos = semPergunta ? [] : Array.isArray(gab[0]) ? gab : [gab];
    linhas.push(`### ${p.id} · ${p.title} — nível ${p.tier}`);
    linhas.push("");
    linhas.push(`**Mecânica:** ${MECANICA[p.id] ?? "—"}`);
    linhas.push("");
    linhas.push(`**Artefato:** ${(p.artifacts ?? []).map((a) => a.name ?? a.label ?? a.id).join(" · ") || "nenhum"}`);
    linhas.push("");
    if (semPergunta) {
      linhas.push("**Resposta:** — (pacote sem pergunta; concluir a sequência de provas)");
    } else if (campos.length === 1) {
      const aceitas = Array.isArray(campos[0]) ? campos[0] : [campos[0]];
      linhas.push(`**Resposta:** \`${aceitas[0]}\`${aceitas.length > 1 ? ` (aceita também: ${aceitas.slice(1).map((a) => `\`${a}\``).join(", ")})` : ""}`);
    } else {
      linhas.push("**Respostas (na ordem dos campos):**");
      linhas.push("");
      campos.forEach((campo, i) => {
        const aceitas = Array.isArray(campo) ? campo : [campo];
        linhas.push(`${i + 1}. ${p.fields[i]} → \`${aceitas[0]}\`${aceitas.length > 1 ? ` (ou ${aceitas.slice(1).join(" / ")})` : ""}`);
      });
    }
    linhas.push("");
    linhas.push("**Pistas:**");
    p.hints.forEach((h, i) => linhas.push(`${i + 1}. ${h}`));
    linhas.push("");
    linhas.push("**Recompensa (o que o jogador lê ao acertar):**");
    linhas.push("");
    const recompensa = (recompensas[p.id] ?? "").replace(/\n/g, " ");
    linhas.push(recompensa ? `> ${recompensa}` : "> — (sem recompensa anexada)");
    linhas.push("");
  }
}

writeFileSync(join(root, "_gabarito", "SOLUCOES.md"), linhas.join("\n"), "utf8");
console.log(`_gabarito/SOLUCOES.md gerado — ${PUZZLES.length} pacotes documentados`);
