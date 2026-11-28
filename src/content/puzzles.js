/**
 * ESCADA DE ENIGMAS — 36 pacotes, 6 setores, dificuldade crescente.
 *
 * Regra de ouro deste arquivo: se o fato necessário para resolver não está no
 * briefing, nos artefatos de /public/arquivos ou num dossiê citado aqui, o
 * enigma está quebrado. As respostas NÃO vivem aqui — só os digests, gerados
 * por tools/selos.mjs a partir de _gabarito/answers.json.
 *
 * kinds de artefato:
 *   text  — bloco de texto para copiar
 *   audio — player de áudio
 *   image — imagem inline
 *   file  — link para download
 *   doc   — abre um dossiê do acervo
 */

export const SECTORS = [
  {
    n: 1,
    code: "SETOR 01",
    name: "Correspondência",
    tier: [1, 2],
    state: "recuperado",
    intro:
      "O lote apreendido no portão do Refúgio Cigarra. Nada aqui chegou ao destinatário. Dentro do sonho estas cartas continuam sendo escritas — e continuam sendo interceptadas.",
  },
  {
    n: 2,
    code: "SETOR 02",
    name: "Registros civis",
    tier: [2, 3],
    state: "recuperado",
    intro:
      "Fichas, datas e contagens. O índice não aceita estimativa: quem responde por aproximação fica preso no mesmo número para sempre — e o labirinto devolve o corredor inteiro para você medir de novo.",
  },
  {
    n: 3,
    code: "SETOR 03",
    name: "Transcrições",
    tier: [3, 4],
    state: "corrompido",
    intro:
      "Áudio recuperado do corredor norte. Este setor sobreviveu pela metade: o que se ouve não é o que está gravado. O receptor do abrigo ainda pega o canal — mas ninguém sabe em que frequência a voz está.",
  },
  {
    n: 4,
    code: "SETOR 04",
    name: "Dados ausentes",
    tier: [3, 5],
    state: "ausente",
    intro:
      "Nunca chegou ao núcleo. Não há índice deste setor — só fragmentos que outras pessoas deixaram em outros lugares. O sonho também tem buracos, e os buracos têm forma.",
  },
  {
    n: 5,
    code: "SETOR 05",
    name: "Arquivo morto",
    tier: [4, 5],
    state: "recuperado",
    intro:
      "O que restou depois que o índice desistiu de indexar. Camadas dentro de camadas: cada pacote aqui tem um pacote dentro — e cada camada custa um pedaço de corredor.",
  },
  {
    n: 6,
    code: "SETOR 06",
    name: "O que insiste em voltar",
    tier: [5, 5],
    state: "selado",
    intro:
      "Os seis marcos, a média e o que sempre retorna. Este setor não esconde nada novo: ele cobra o que você já viu. É aqui que o sonho admite, sem pudor, que está repetindo.",
  },
];

export const PUZZLES = [
  /* ─────────────── SETOR 01 ─────────────── */
  {
    id: "RAM-001", sector: 1, tier: 1, title: "Selo postal",
    brief:
      "O primeiro envelope do lote veio com as letras deslocadas. O carteiro usou o método mais antigo que existe — o mesmo que Júlio César usava para não ser lido.",
    artifacts: [{ k: "text", label: "carimbo do envelope", v: "HQWUHJD GDV FDUWDV" }],
    fields: ["O que o envelope pedia?"],
    hints: [
      "O alfabeto foi empurrado, não trocado. Todas as letras andaram o mesmo número de casas.",
      "O deslocamento é 3, para a esquerda.",
      "H→E, Q→N, W→T. A primeira palavra tem sete letras.",
    ],

  },
  {
    id: "RAM-002", sector: 1, tier: 1, title: "Lacre espelhado",
    brief:
      "Quatro letras gravadas no lacre de cera. O alfabeto está refletido: cada letra virou a sua oposta, do outro lado do meio.",
    artifacts: [{ k: "text", label: "gravação no lacre", v: "LGGL" }],
    fields: ["Quem assinou o lacre?"],
    hints: [
      "A↔Z, B↔Y, C↔X. O alfabeto se dobra ao meio.",
      "A letra L está no lugar do O. G está no lugar do T.",
      "O nome tem quatro letras e aparece em quase todo o setor.",
    ],

  },
  {
    id: "RAM-003", sector: 1, tier: 1, title: "Telegrama em base64",
    brief:
      "Três letras maiúsculas, um símbolo, dois sinais de igual. Não é cifra: é texto comum vestido de outra coisa.",
    artifacts: [{ k: "text", label: "corpo do telegrama", v: "Q0xBSVJF" }],
    fields: ["Nome da remetente"],
    hints: [
      "Termina com “=”. Isso é assinatura de base64.",
      "O terminal tem decodificador de base64 na aba FERRAMENTAS.",
      "Seis letras. Começa com C e termina com E.",
    ],

  },
  {
    id: "RAM-004", sector: 1, tier: 1, title: "Operador em código",
    brief:
      "Um único operador respondeu pela rede de comunicadores durante toda a Quarta Expedição. O registro chegou em pontos e traços.",
    artifacts: [{ k: "text", label: "registro do comunicador", v: "-.- .- .-.. .." }],
    fields: ["Identificador do operador"],
    hints: [
      "Um traço longo, três curtos. Ponto = curto, traço = longo.",
      "O primeiro grupo (-.-) é K. O segundo (.-) é A.",
      "Termina em -.. .. que é L I.",
    ],

  },
  {
    id: "RAM-005", sector: 1, tier: 1, title: "Contagem do lote",
    brief:
      "Uma etiqueta binária no fundo da caixa. O índice só aceita número decimal na ficha.",
    artifacts: [
      { k: "text", label: "etiqueta", v: "101101" },
      { k: "doc", id: "d13" },
    ],
    fields: ["Número da etiqueta em decimal"],
    hints: [
      "Binário tem base 2: cada posição vale o dobro da anterior, da direita para a esquerda.",
      "Da esquerda: 32 + 8 + 4 + 1.",
      "O resultado está entre 40 e 50.",
    ],

  },
  {
    id: "RAM-006", sector: 1, tier: 1, title: "Selo de treze",
    brief:
      "O selo do diretor do índice. As letras rodaram meio alfabeto — treze casas. Esse número vai voltar.",
    artifacts: [{ k: "text", label: "selo do diretor", v: "ZVAREIN" }],
    fields: ["Sobrenome do diretor do índice"],
    hints: [
      "Treze casas é exatamente metade do alfabeto: quem usa esse deslocamento cifra e decifra com a mesma operação.",
      "Rode treze casas. M volta a ser M? Não — Z volta a ser M.",
      "Termina em “ERVA”.",
    ],

  },

  /* ─────────────── SETOR 02 ─────────────── */
  {
    id: "RAM-007", sector: 2, tier: 2, title: "Ficha sem nome",
    brief:
      "A ficha clínica perdeu o nome do sujeito. Sobraram as posições das letras no alfabeto.",
    artifacts: [{ k: "text", label: "campos da ficha", v: "5 18 9 19" }],
    fields: ["Nome do sujeito"],
    hints: [
      "A=1, B=2, C=3. Cada número é uma letra.",
      "5 é E, 18 é R, 9 é I.",
      "É a pesquisadora do arquivo psicológico 07.",
    ],

  },
  {
    id: "RAM-008", sector: 2, tier: 2, title: "Órgão emissor",
    brief:
      "O carimbo do órgão saiu em hexadecimal. Quatro bytes, a sigla do programa que criou o Portão.",
    artifacts: [{ k: "text", label: "carimbo", v: "50 47 50 4D" }],
    fields: ["Sigla do programa"],
    hints: [
      "Cada par hexadecimal é um caractere em ASCII. 50 é a letra P.",
      "47 é G, 4D é M.",
      "São quatro letras e o nome do programa aparece na cronologia.",
    ],

  },
  {
    id: "RAM-009", sector: 2, tier: 2, title: "Data do abandono",
    brief:
      "A investigação diz quando os pais saíram e quantos anos a criança tinha. O índice quer o ano em que ela nasceu.",
    artifacts: [
      { k: "doc", id: "d1" },
      { k: "doc", id: "d14" },
    ],
    fields: ["Ano de nascimento de Kali"],
    hints: [
      "Saída em 08/11/5871, com 8 anos.",
      "5871 menos 8.",
      "O ano começa com 58.",
    ],

  },
  {
    id: "RAM-010", sector: 2, tier: 2, title: "Quantas chegaram",
    brief:
      "O lote inteiro foi apreendido no portão. A pergunta é a única que importa: quantas cartas o destinatário leu?",
    artifacts: [{ k: "doc", id: "d7" }],
    fields: ["Cartas entregues ao destinatário"],
    hints: [
      "Leia a linha “Entregues ao destinatário” com atenção.",
      "O número está na tabela do lote.",
      "Não é 86.",
    ],

  },
  {
    id: "RAM-011", sector: 2, tier: 2, title: "Tentativa",
    brief:
      "O briefing de integração é explícito sobre quantos grupos vieram antes do seu. O índice quer o número do grupo atual.",
    artifacts: [{ k: "doc", id: "d2" }],
    fields: ["Número do grupo atual"],
    hints: [
      "Criaturas se adaptam. Vocês são a enésima tentativa.",
      "Os outros grupos não aprenderam.",
      "É o número seguinte ao 12.",
    ],

  },
  {
    id: "RAM-012", sector: 2, tier: 2, title: "Soma do lote",
    brief:
      "A caixa 04 tem duas pilhas de envelopes, uma do pai e uma da mãe. O índice quer o total.",
    artifacts: [{ k: "doc", id: "d7" }],
    fields: ["Total de cartas no lote"],
    hints: [
      "55 de um, 31 de outra.",
      "Some os dois números.",
      "Passa de 80 e não chega a 90.",
    ],

  },

  /* ─────────────── SETOR 03 ─────────────── */
  {
    id: "RAM-013", sector: 3, tier: 3, title: "Canal 09",
    brief:
      "Um trecho de nove segundos do canal 09. Ninguém fala. Ainda assim, há uma palavra inteira dentro do arquivo — desenhada em frequência.",
    artifacts: [
      { k: "audio", src: "/arquivos/canal_09.wav", name: "canal_09.wav", meta: "281 KB · WAV 16 kHz mono · 9 s" },
    ],
    fields: ["Nome que aparece no espectro"],
    hints: [
      "Não é para ouvir. É para ver: espectrograma do arquivo.",
      "Use escala de frequência LINEAR, não logarítmica — em logarítmica a palavra entorta.",
      "Cinco letras. É o nome que responde quando você chama.",
    ],

  },
  {
    id: "RAM-014", sector: 3, tier: 3, title: "Pulso 07",
    brief:
      "Uma transmissão curta em CW — onda contínua interrompida. Duas palavras, separadas por um silêncio mais longo.",
    artifacts: [
      { k: "audio", src: "/arquivos/pulso_07.wav", name: "pulso_07.wav", meta: "192 KB · WAV 16 kHz mono" },
    ],
    fields: ["As duas palavras decodificadas"],
    hints: [
      "É morse. Ponto curto, traço longo — o pulso mais curto do arquivo é a unidade.",
      "A primeira palavra tem quatro letras, a segunda também.",
      "O primeiro e o último caractere da primeira palavra são iguais.",
    ],

  },
  {
    id: "RAM-015", sector: 3, tier: 3, title: "Ramal 13",
    brief:
      "Quatro tons duplos, do tipo que um telefone analógico faz antes de completar a chamada. Aqui viraram número.",
    artifacts: [
      { k: "audio", src: "/arquivos/ramal_13.wav", name: "ramal_13.wav", meta: "25 KB · WAV 16 kHz mono" },
    ],
    fields: ["Sequência de quatro dígitos"],
    hints: [
      "Cada dígito é a soma de duas frequências: uma da linha, uma da coluna.",
      "É DTMF, o mesmo padrão do teclado de telefone. Qualquer detector de tons decodifica.",
      "Começa com 4 e não tem dígito repetido.",
    ],

  },
  {
    id: "RAM-016", sector: 3, tier: 4, title: "Portadora",
    brief:
      "Três tons puros em sequência. Dois são o mesmo. O do meio não é — e é esse que importa.",
    artifacts: [
      { k: "audio", src: "/arquivos/portadora.wav", name: "portadora.wav", meta: "143 KB · WAV 16 kHz mono" },
      { k: "doc", id: "d15" },
    ],
    fields: ["Frequência do tom intruso, em Hz"],
    hints: [
      "Um analisador de espectro (ou o próprio Audacity em Analyse → Plot Spectrum) mostra três picos.",
      "Os dois iguais estão em 1000 Hz. O do meio está acima disso, abaixo de 1500.",
      "É 1313 — o mesmo número do ano em que o Vazio apareceu no mundo.",
    ],

  },
  {
    id: "RAM-017", sector: 3, tier: 4, title: "Cronologia do colapso",
    brief:
      "O log do PGPM 07 marca tudo em tempo relativo ao início do protocolo. Do primeiro pedido ao último ping, quantos minutos a instalação levou para deixar de existir?",
    artifacts: [{ k: "doc", id: "d4" }],
    fields: ["Duração em minutos, arredondada para baixo"],
    hints: [
      "Primeiro evento: T+00:02:33. Último: T+00:19:40.",
      "19:40 menos 02:33 dá 17 minutos e 7 segundos.",
      "A pergunta pede o minuto inteiro: 17.",
    ],

  },
  {
    id: "RAM-018", sector: 3, tier: 4, title: "As bordas",
    brief:
      "Sete linhas transcritas do áudio 09. O operador deixou uma nota na margem: não leia as frases, leia as bordas.",
    artifacts: [{ k: "doc", id: "d6" }],
    fields: ["Palavra formada pelas bordas"],
    hints: [
      "Borda, em texto, é a primeira letra de cada linha.",
      "C, E, N, S, U, R...",
      "É o que a T.U.R. faz com tudo o que não lhe convém.",
    ],

  },

  /* ─────────────── SETOR 04 ─────────────── */
  {
    id: "RAM-019", sector: 4, tier: 3, title: "O campo que falta",
    brief:
      "Cinco campos de um registro de setor. Um deles foi comido pela corrupção — mas a soma declarada no rodapé sobreviveu.",
    artifacts: [
      { k: "text", label: "registro de setor", v: "01 · 07 · 13 · ██ · 04\\nsoma declarada: 30" },
    ],
    fields: ["Valor do campo ausente"],
    hints: [
      "Soma conhecida: 1 + 7 + 13 + 4.",
      "Isso dá 25. Faltam 5 para chegar a 30.",
      "É um número de um dígito.",
    ],

  },
  {
    id: "RAM-020", sector: 4, tier: 3, title: "Foto de registro",
    brief:
      "Uma fotografia de arquivo, digitalizada em 5871. A imagem não mostra nada de útil. O arquivo, sim.",
    artifacts: [
      { k: "image", src: "/arquivos/registro_07.jpg", name: "registro_07.jpg", meta: "193 KB · JPEG · 900×620" },
    ],
    fields: ["Chave de indexação gravada nos metadados"],
    hints: [
      "Não olhe a foto. Olhe o que a foto carrega: EXIF.",
      "exiftool, Aperi'Solve, ou Propriedades → Detalhes no Windows.",
      "O campo UserComment diz “chave de indexacao” e um ano de quatro dígitos.",
    ],

  },
  {
    id: "RAM-021", sector: 4, tier: 4, title: "Captura A / Captura B",
    brief:
      "Duas capturas do mesmo corredor, feitas com segundos de diferença. A princípio são idênticas. O que mudou continua lá, esperando alguém aumentar o contraste.",
    artifacts: [
      { k: "image", src: "/arquivos/captura_a.png", name: "captura_a.png", meta: "919 KB · PNG" },
      { k: "image", src: "/arquivos/captura_b.png", name: "captura_b.png", meta: "926 KB · PNG" },
      { k: "doc", id: "d16" },
    ],
    fields: ["Quantos moradores a diferença revela?"],
    hints: [
      "Subtraia uma da outra, ou apenas estique os níveis da segunda.",
      "A diferença está no canal vermelho e no azul, no mesmo lugar.",
      "A imagem diz um nome e um número. O número é o que se pede.",
    ],

  },
  {
    id: "RAM-022", sector: 4, tier: 4, title: "Quatro fragmentos",
    brief:
      "O leitor óptico do arquivo morreu. Sobraram quatro pedaços do mesmo código, em ordem embaralhada. Remonte e leia.",
    artifacts: [
      { k: "image", src: "/arquivos/qr_1.png", name: "qr_1.png", meta: "480×240" },
      { k: "image", src: "/arquivos/qr_2.png", name: "qr_2.png", meta: "480×240" },
      { k: "image", src: "/arquivos/qr_3.png", name: "qr_3.png", meta: "480×240" },
      { k: "image", src: "/arquivos/qr_4.png", name: "qr_4.png", meta: "480×240" },
    ],
    fields: ["Código do arquivo (quatro dígitos)"],
    hints: [
      "Um QR tem três quadrados grandes de canto. Eles dizem qual pedaço vai onde.",
      "Cole os quatro em um editor de imagem, 2×2, sem espaço entre eles.",
      "O resultado abre como TUR://ARQUIVO/XXXX.",
    ],

  },
  {
    id: "RAM-023", sector: 4, tier: 5, title: "Bits menos significativos",
    brief:
      "A foto passou por quatro leitores diferentes e todos juraram que estava limpa. Está — visualmente. Nos bits que ninguém olha, há uma palavra.",
    artifacts: [
      { k: "image", src: "/arquivos/foto_lsb.png", name: "foto_lsb.png", meta: "955 KB · PNG" },
    ],
    fields: ["Palavra escondida nos bits menos significativos"],
    hints: [
      "LSB: o último bit de cada byte de cor. Alterá-lo muda o pixel em 1 de 255 — invisível.",
      "Extraia o bit 0 do canal vermelho, um byte por pixel, em ordem de leitura. Termina em 0x00.",
      "Onze letras. É a entidade que o mundo de Atheosis prefere não nomear.",
    ],

  },
  {
    id: "RAM-024", sector: 4, tier: 5, title: "Ficha de identificação",
    brief:
      "Uma estrutura fala. O terminal de levantamento abriu cinco campos e espera que você responda por ela. Tudo o que você precisa está na ficha de campo 04.",
    artifacts: [{ k: "doc", id: "d3" }],
    fields: [
      "Quem eu sou?",
      "Quem me construiu?",
      "Quantos moradores?",
      "Onde fico?",
      "Quantos giram?",
    ],
    hints: [
      "As respostas estão todas no mesmo documento — mas nenhuma aparece na ordem em que é perguntada.",
      "MORADORES: a construtora e a casa. GIRAM: conte os anéis.",
      "São cinco respostas: um nome, um nome, um número, um lugar, um número.",
    ],

  },

  /* ─────────────── SETOR 05 ─────────────── */
  {
    id: "RAM-025", sector: 5, tier: 4, title: "Duas camadas",
    brief:
      "O arquivo foi codificado uma vez. Depois, codificado de novo, com a mesma ferramenta. Quem parar na primeira camada vai ler lixo.",
    artifacts: [{ k: "text", label: "pacote", v: "UTBsSFFWSlNRUT09" }],
    fields: ["Nome do refúgio"],
    hints: [
      "Base64 não termina necessariamente em “=”. Decodifique e veja o que sai.",
      "O que sai ainda é base64. Decodifique de novo.",
      "Sete letras. É o refúgio dos portões e das expedições.",
    ],

  },
  {
    id: "RAM-026", sector: 5, tier: 5, title: "Lacre rompido",
    brief:
      "Um PNG de 551 KB que abre normalmente. Ele também é outra coisa: procure depois do fim da imagem.",
    artifacts: [
      { k: "file", src: "/arquivos/lacre.png", name: "lacre.png", meta: "551 KB · PNG" },
      { k: "doc", id: "d17" },
    ],
    fields: ["Código do manuscrito"],
    hints: [
      "Um arquivo pode ser dois formatos ao mesmo tempo. O PNG termina em IEND; o que vem depois não é imagem.",
      "Rode binwalk, ou simplesmente tente descompactar o PNG com unzip/7-Zip.",
      "Dentro há um manuscrito com uma linha em maiúsculas: MARFIM-09.",
    ],

  },
  {
    id: "RAM-027", sector: 5, tier: 5, title: "Cifra do índice",
    brief:
      "Vigenère. A chave é o sobrenome do diretor — o mesmo que assina o selo do setor 01. Sem a chave, o texto é ruído; com ela, é uma frase.",
    artifacts: [{ k: "text", label: "pacote 027", v: "AXNHIVOHWYXR" }],
    fields: ["Frase decodificada (sem espaços)"],
    hints: [
      "A chave tem sete letras e é um nome próprio.",
      "Vigenère: some a letra do texto com a letra da chave, repetindo a chave.",
      "Decodifica para “O PADRAO VOLTA”. O terminal aceita com ou sem espaço.",
    ],

  },
  {
    id: "RAM-028", sector: 5, tier: 5, title: "Sem máscara",
    brief:
      "Sete bytes em hexadecimal. Um único byte de chave foi aplicado a todos eles, com XOR. A chave não é dada — mas o texto resultante é uma palavra.",
    artifacts: [{ k: "text", label: "bytes", v: "7C 63 6D 63 6B" }],
    fields: ["Palavra decodificada"],
    hints: [
      "XOR com um byte só: teste 0x00 a 0xFF até sair texto legível.",
      "O resultado tem cinco letras e todas são alfabéticas.",
      "A chave é 0x2A (42). O resultado é quem anda sob o Vazio sem se alimentar.",
    ],

  },
  {
    id: "RAM-029", sector: 5, tier: 5, title: "Selo numérico",
    brief:
      "Um PIN de quatro dígitos foi passado por SHA-256 antes de ser arquivado. O digest sobreviveu; o número, não. São dez mil possibilidades.",
    artifacts: [{ k: "text", label: "digest", v: "b6f6b6715fae0829" }],
    fields: ["PIN de quatro dígitos"],
    hints: [
      "São só 10.000 combinações — um laço de dois segundos resolve.",
      "O digest completo é o SHA-256 do PIN em texto, sem sal, sem espaço.",
      "Começa com 7 e termina com 4.",
    ],

  },
  {
    id: "RAM-030", sector: 5, tier: 5, title: "Cifra de Bacon",
    brief:
      "Cinco grupos de cinco letras. Só existem duas letras aqui — e elas não significam nada sozinhas. Significam em conjunto.",
    artifacts: [{ k: "text", label: "pacote 030", v: "ABAAA AAABB AAAAA AAABB AABAA" }],
    fields: ["Palavra decodificada"],
    hints: [
      "Cifra de Bacon: cada letra é um padrão de cinco A/B.",
      "ABAAA = I. AAABB = D. AAAAA = A.",
      "Cinco letras. É o que a RAM não consegue medir.",
    ],

  },

  /* ─────────────── SETOR 06 ─────────────── */
  {
    id: "RAM-031", sector: 6, tier: 5, title: "Intervalo",
    brief:
      "A cronologia tem seis marcos. Quantos anos separam a descoberta do Vazio do ano corrente do índice?",
    artifacts: [{ k: "doc", id: "d5" }],
    fields: ["Intervalo em anos"],
    hints: [
      "Descoberta em 3131. Ano corrente do índice: 5913.",
      "5913 menos 3131.",
      "Está entre 2700 e 2800.",
    ],

  },
  {
    id: "RAM-032", sector: 6, tier: 5, title: "A média",
    brief:
      "Seis números recuperados de seis pacotes diferentes. O índice não quer a soma. Quer a média — é o único número que ele respeita.",
    artifacts: [
      { k: "text", label: "amostras", v: "12 · 44 · 07 · 91 · 23 · 18" },
      { k: "doc", id: "d11" },
    ],
    fields: ["Média aritmética"],
    hints: [
      "Some os seis e divida por seis.",
      "A soma é 195.",
      "Não é um número inteiro. Use ponto ou vírgula.",
    ],

  },
  {
    id: "RAM-033", sector: 6, tier: 5, title: "Quem assinou",
    brief:
      "O relatório de investigação sobre o abandono tem autor. O índice quer o sobrenome de quem escreveu.",
    artifacts: [{ k: "doc", id: "d1" }],
    fields: ["Sobrenome do investigador"],
    hints: [
      "Está assinado no rodapé do relatório.",
      "Minadiel ______.",
      "Oito letras, começa com C.",
    ],

  },
  {
    id: "RAM-034", sector: 6, tier: 5, title: "A carta 87",
    brief:
      "O lote tem 86 cartas. A pergunta é sobre a 87ª: quem guardou todas as outras e nunca entregou nenhuma?",
    artifacts: [{ k: "doc", id: "d7" }],
    fields: ["Responsável pela apreensão"],
    hints: [
      "A resposta está na tabela, na última linha.",
      "São três letras e um ponto em cada.",
      "A organização que construiu os refúgios.",
    ],

  },
  {
    id: "RAM-035", sector: 6, tier: 5, title: "Dias fora",
    brief:
      "Dois sobreviventes, dois números diferentes. O índice quer a soma dos dias que os dois passaram fora do Refúgio.",
    artifacts: [{ k: "doc", id: "d1" }],
    fields: ["Soma dos dias"],
    hints: [
      "Otto sobreviveu 49 dias. Claire, 13.",
      "Some os dois valores.",
      "Está entre 60 e 65.",
    ],

  },
  {
    id: "RAM-036", sector: 6, tier: 5, title: "O último selo",
    brief:
      "Este pacote não traz artefato. Ele pede as seis chaves que você recuperou, na ordem dos setores. O índice não aceita nenhuma delas com erro.",
    artifacts: [
      { k: "text", label: "formulário de selo", v: "SETOR 01 ................\nSETOR 02 ................\nSETOR 03 ................\nSETOR 04 ................\nSETOR 05 ................\nSETOR 06 ................" },
      { k: "doc", id: "d12" },
    ],
    fields: [
      "Chave do setor 01",
      "Chave do setor 02",
      "Chave do setor 03",
      "Chave do setor 04",
      "Chave do setor 05",
      "Chave do setor 06",
    ],
    hints: [
      "Cada chave é a resposta que abriu o pacote mais importante do setor: 001, 009, 015, 022, 026, 031.",
      "Setor 01: o que o envelope pedia. Setor 02: o ano de nascimento. Setor 03: o ramal.",
      "Setor 04: o código do QR (022). Setor 05: o código do manuscrito. Setor 06: o intervalo em anos.",
    ],

  },
];

export const PUZZLE_BY_ID = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));

export const sectorOf = (p) => SECTORS.find((s) => s.n === p.sector);

export const puzzlesOfSector = (n) => PUZZLES.filter((p) => p.sector === n);
