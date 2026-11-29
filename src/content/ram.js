/**
 * ─────────────────────────────────────────────────────────────────────
 *  CONTEÚDO DO ARG
 *  Todo texto, canal e arquivo vive aqui. Editar este arquivo não exige
 *  mexer em componente nenhum.
 *
 *  Para transformar um pacote selado em enigma de verdade:
 *    1. gere o digest:  node -e "console.log(require('crypto')
 *         .createHash('sha256').update('RAM::SEAL::'+SUA_CHAVE)
 *         .digest('hex'))"
 *    2. cole em keyDigest
 *    3. escreva a resposta em body
 *  Com keyDigest preenchido o campo de chave passa a validar de verdade;
 *  com keyDigest null o terminal responde "canal de chave fechado".
 * ─────────────────────────────────────────────────────────────────────
 */

export const PROJECT = {
  title: "REGRESSÃO A MEDIA",
  titleLines: ["REGRESSÃO", "A MEDIA"],
  code: "PROJETO RAM",
  subtitle: "Índice de continuidade",
  operator: "K. MINERVA",
  role: "DIRETORIA DE CONTINUIDADE",
  interlocutor: "E. FORTUNA",
  interlocutorRole: "CANAL 13 / NÃO INDEXADO",
  org: "T.U.R. — UNIDADE TÁTICA DE RESTAURAÇÃO",
  node: "RAM-01 / BRT",
  classification: "RESTRITO — NÍVEL 4",
  windowLabel: "29 NOV 2026 · 17:00 BRT (UTC−3)",
};

export const BOOT = {
  eyebrow: "RECONSTRUÇÃO DO ÍNDICE",
  titleRunning: "AGUARDANDO JANELA DE ACESSO",
  titleOpen: "JANELA AUTORIZADA",
  note:
    "O índice reconstrói uma memória que não é sua. Cada ponto percentual é um " +
    "pedaço de sonho que voltou ao lugar de onde saiu.",
  logs: [
    { at: 140, label: "núcleo RAM-01 · inicialização a frio", value: "OK", tone: "ok" },
    { at: 520, label: "montando índice de continuidade", value: "6 SETORES", tone: "mute" },
    { at: 860, label: "setor 01 — correspondência", value: "88%", tone: "ok" },
    { at: 1180, label: "setor 02 — registros civis", value: "74%", tone: "ok" },
    { at: 1520, label: "setor 03 — transcrições", value: "CORROMPIDO", tone: "warn" },
    { at: 1880, label: "setor 04 — dados ausentes", value: "—", tone: "warn" },
    { at: 2240, label: "derivando chave de sessão", value: "4096 B", tone: "mute" },
    { at: 2600, label: "verificação de integridade", value: "3 FALHAS IGNORADAS", tone: "warn" },
    { at: 2960, label: "handshake T.U.R.", value: "41 MS", tone: "ok" },
    { at: 3400, label: "aguardando janela de acesso autorizada", value: "PENDENTE", tone: "wait" },
  ],
  finalizing: [
    "janela autorizada pelo índice",
    "reconstrução concluída",
    "liberando terminal de autenticação",
  ],
};

export const LOGIN = {
  eyebrow: "TERMINAL DE AUTENTICAÇÃO",
  hint:
    "Credenciais emitidas antes do sonho começar. Sem elas, o índice abre pelo trabalho: o acesso forçado cobra os oito ensaios.",
  idLabel: "IDENTIFICADOR",
  idPlaceholder: "server-…",
  keyLabel: "CHAVE DE ACESSO",
  keyPlaceholder: "chave hexadecimal",
  submit: "AUTENTICAR",
  submitting: "VALIDANDO…",
  granted: "ACESSO CONCEDIDO",
  digestLabel: "DIGEST LOCAL",
  forcadoLink: "não sabe o identificador e a chave?",
  forcadoNome: "acesso forçado",
  forcadoOk: "acesso forçado concluído —",
  forcadoEntrar: "entrar sem credenciais",
  errors: {
    id: "IDENTIFICADOR NÃO CONSTA NO ÍNDICE DE OPERADORES.",
    key: "CHAVE REJEITADA — DIVERGÊNCIA NO DIGEST.",
    crypt:
      "TERMINAL SEM SUPORTE CRIPTOGRÁFICO. ABRA POR HTTPS OU POR LOCALHOST.",
    locked: "TERMINAL BLOQUEADO. NOVAS TENTATIVAS EM",
    attempts: "TENTATIVA REGISTRADA NO LOG DE AUDITORIA",
  },
  sessionNote: "SESSÃO REGISTRADA · RAM-01 · UTC−3",
};

export const HUB = {
  sessionLabel: "SESSÃO",
  logout: "ENCERRAR SESSÃO",
  banner:
    "PACOTE 01 RECEBIDO PARCIALMENTE — 3 DE 6 SETORES INDEXADOS. AS CHAVES RESTANTES CHEGAM POR CANAL EXTERNO.",
  modules: [
    { id: "comms", name: "Comunicadores", status: "1 ABERTO · 2 SELADOS" },
    { id: "files", name: "Arquivos", status: "4 SELADOS" },
    { id: "rules", name: "Diretrizes", status: "SETOR 03" },
    { id: "index", name: "Índice", status: "PARCIAL" },
  ],
};

export const CHANNELS = [
  {
    id: "CN-001",
    from: "E. FORTUNA",
    origin: "ANTENA / CANAL 13 · NÃO INDEXADO",
    at: "29 NOV 2026 · 04:41",
    title: "Nota de abertura",
    state: "open",
    body: [
      "Se você está lendo isto, achou o computador. Bom. Eu tenho pouca janela, e você tem menos.",
      "O lugar onde vocês estão não é um labirinto. É um sonho com paredes. O sonho é do Kali, e ele está preso no fundo dele, num ponto em que o corredor se repete.",
      "Não procurem o Kali sala por sala. Procurem pelo índice. Cada pacote que este terminal aceita é uma lembrança que volta para o lugar dela — quando o índice fechar, o sonho não vai ter para onde se esconder.",
      "Eu falo com vocês pela antena. Se eu disser algo que ainda não aconteceu, não corrija. Ainda não aconteceu para vocês.",
      "E não perguntem meu nome ao índice. Eu não estou nele.",
      "Se o padrão se repetir, não conserte. Só anote a hora.",
    ],
    sign: "— E. FORTUNA · CANAL 13",
  },
  {
    id: "CN-002",
    from: "NÓ SUL-4",
    origin: "RELAY 07 / REGIÃO SUL",
    at: "—",
    title: "Transmissão em pacote único",
    state: "sealed",
    keyDigest: null,
    meta: "1.8 MB · CIFRA RC-4",
    cipher:
      "9f2ac41d7b0e55aa1c33d8e0f7742bb1a0cc9d41e7f3 0b8d 77aa c4e1 9d02 8baf 331c 77d0 e5a2 6b19 c884 0f3e d772 aa51 b0c9 4e88 1d3f 7a02 9bc6 55e1",
  },
  {
    id: "CN-003",
    from: "ORIGEM NÃO IDENTIFICADA",
    origin: "ROTA FORA DO ÍNDICE",
    at: "—",
    title: "Pacote sem cabeçalho",
    state: "sealed",
    keyDigest: null,
    meta: "412 KB · CIFRA DESCONHECIDA",
    cipher:
      "?? 7d1c 00aa f399 2e5b cc71 88ad 04f2 6b9e d511 33aa 7f08 c2dd 19b4 ee60 5a37 9c0d 81fe 44b2 6a77 d0ac",
  },
];

export const FILES = [
  {
    id: "ARQ-01",
    name: "indice_continuidade.ram",
    meta: "2.4 MB · RAM/ÍNDICE · 29/11/2026",
    seal: "9f2a…c41d",
    state: "sealed",
    keyDigest: null,
    title: "Índice de continuidade",
    cipher:
      "1a7f 3c02 88be 4d91 07cc a2e5 6b30 d1f8 55a9 0c77 e3b1 92da 4f60 8c15 ab07 3e2d c990 7b4f 12ae d850 66c3 b109 8e77 4a2f",
    body: null,
  },
  {
    id: "ARQ-02",
    name: "transcricao_setor_03.txt",
    meta: "118 KB · TEXTO · INTEGRIDADE 41%",
    seal: "c07e…88ab",
    state: "sealed",
    keyDigest: null,
    title: "Transcrição — setor 03",
    cipher:
      "e2b8 4f10 9d33 07aa c561 22f9 8b04 d7ee 3c16 99a5 7f20 bb48 05dd 6e91 a3c7 40b2 f988 1d6e 5b03 aa71 22cf 9e4b d008 7f13",
    body: null,
  },
  {
    id: "ARQ-03",
    name: "lista_operadores.csv",
    meta: "6 KB · TABELA · 4 REGISTROS",
    seal: "4471…0de3",
    state: "sealed",
    keyDigest: null,
    title: "Operadores vinculados",
    cipher:
      "aa04 7c19 3e82 55d1 0f7b c944 28ae 6d10 bb37 e0c5 91fa 4d26 8830 1cbe 7a55 f902 d3ee 6617 0b8c 25df 9944 7e0a bb31 c6d8",
    body: null,
  },
  {
    id: "ARQ-04",
    name: "anexo_07_audio.ogg",
    meta: "3.1 MB · ÁUDIO 41:07 · 1 CANAL",
    seal: "6b5f…2a90",
    state: "sealed",
    keyDigest: null,
    title: "Anexo 07 — áudio",
    cipher:
      "55ce 11a0 8b47 d29f 3c66 e0b4 7f81 22da c903 6e55 b874 0f2c 91ae 44d7 6b09 8f31 20cc dd57 7a96 13b0 e48e 5902 af6b c117",
    body: null,
  },
];

export const CLEARED = {
  rules: {
    title: "Diretrizes",
    text:
      "Este módulo depende do setor 03, que não sobreviveu à indexação. Nada aqui é recuperável por este terminal.",
  },
  index: {
    title: "Índice",
    text:
      "Mapa parcial: 3 setores de 6. Setor 03 corrompido, setor 04 ausente, setores 05 e 06 nunca chegaram ao núcleo.",
  },
};

export const SEAL_TEXT = {
  prompt: "INSERIR CHAVE DO PACOTE",
  submit: "DESCRIPTOGRAFAR",
  closed:
    "CANAL DE CHAVE FECHADO — nenhuma chave foi emitida para este pacote. Aguarde instrução externa.",
  denied: "CHAVE REJEITADA — o digest não corresponde ao selo.",
  crypt: "TERMINAL SEM SUPORTE CRIPTOGRÁFICO. ABRA POR HTTPS OU POR LOCALHOST.",
  granted: "SELO ROMPIDO",
};
