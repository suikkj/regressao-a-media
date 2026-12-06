/**
 * EO-01 a EO-06 — enigmas cruzados do pós-Setor 04.
 *
 * As respostas vivem só em `_gabarito/answers-eo.json`; o cliente importa
 * apenas os digests de `selos-eo.js`. Os artefatos usam nomes neutros e não
 * carregam a resposta em texto, EXIF, `alt` ou comentário.
 */

export const EOS = [
  {
    id: "EO-01",
    pergunta: "O nome do começo",
    campo: "Resposta",
    artefato: {
      tipo: "audio",
      src: "/arquivos/arq4-01.wav",
      name: "arq4-01.wav",
      meta: "áudio · 8 s",
    },
  },
  {
    id: "EO-02",
    pergunta: "Quem veio antes?",
    campo: "Resposta",
    artefato: {
      tipo: "imagem",
      src: "/arquivos/arq4-02.png",
      name: "arq4-02.png",
      meta: "digitalização · 1200 × 800",
    },
  },
  {
    id: "EO-03",
    pergunta: "Onde ela está?",
    campo: "Resposta",
    artefato: {
      tipo: "imagem",
      src: "/arquivos/arq4-03.png",
      name: "arq4-03.png",
      meta: "ficha de campo · 1200 × 800",
    },
  },
  {
    id: "EO-04",
    pergunta: "O que isso é?",
    campo: "Resposta",
    artefato: {
      tipo: "imagem",
      src: "/arquivos/arq4-04.png",
      name: "arq4-04.png",
      meta: "planta baixa · 1200 × 800",
    },
  },
  {
    id: "EO-05",
    pergunta: "Quem mentiu para nós?",
    campo: "Resposta",
    artefato: {
      tipo: "imagem",
      src: "/arquivos/arq4-05.png",
      name: "arq4-05.png",
      meta: "página de missal · 1200 × 800",
    },
  },
  {
    id: "EO-06",
    pergunta: "Quem irá nos salvar?",
    campo: "Resposta",
    artefato: {
      tipo: "texto",
      label: "bloco cifrado",
      value: "TRCHBVUFMA",
      hint: "A chave são as primeiras letras das quatro conclusões.",
    },
  },
];

export const TOTAL_EO = EOS.length;
