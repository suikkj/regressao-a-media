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
    name: "Mensagens perdidas",
    tier: [1, 2],
    state: "recuperado",
    intro:
      "Seis mensagens que não chegaram. O lote foi apreendido no portão do Refúgio Cigarra — cartas, fitas e um disco que continua tocando. Dentro do sonho, estas mensagens continuam sendo escritas e interceptadas.",
  },
  {
    n: 2,
    code: "SETOR 02",
    name: "Fantasma do Profano",
    tier: [2, 5],
    state: "recuperado",
    intro:
      "O outro lado do labirinto. Carlito, Desi, Eris e o Protocolo — e a pergunta que o índice não responde: onde nós estamos? O que se recupera aqui não é registro civil: é o que sobrou de alguém que talvez nunca tenha estado vivo.",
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
    id: "RAM-001", sector: 1, tier: 1, title: "Eu… morri?",
    brief:
      "O primeiro pensamento quando cheguei nesse local. O gravador tá sendo bem útil.",
    artifacts: [
      { k: "text", label: "fita do gravador", v: ". ..- -- --- .-. .-. .. / . ..- / -. .- --- / ... . .. / ... . / . ..- / . -. - . -. -.. .. / -- ..- .. - --- / -... . -- --- -. -.. . / . ..- / - --- / --.- ..- . / -.. --- .-. / -.. . / -.-. .- -... . -.-. .-" },
    ],
    fields: ["Quem sou eu?"],
    hints: [
      "A fita está em Morse: pontos e traços. O terminal auxiliar tem a família Morse.",
      "A primeira palavra é EU; a última é CABEÇA.",
      "A pessoa não sabe onde está, mas sabe quem é. O nome tem quatro letras.",
    ],
  },

  {
    id: "RAM-002", sector: 1, tier: 1, title: "Esse som…",
    brief:
      "Eu to escutando um negócio lá longe. S...A...I...D...A? Sério..? Podia ser menos óbvio.",
    artifacts: [
      {
        k: "morseAudio",
        label: "captura do canal",
        meta: "não baixável · gerado no navegador",
        phrase: "Não existe saída de um sonho.",
      },
    ],
    fields: ["Onde ele está?"],
    hints: [
      "Não é voz: são bipes em Morse. Escute os grupos e anote.",
      "A frase começa com NÃO EXISTE.",
      "O lugar não tem porta. A última palavra da frase é a resposta.",
    ],
  },

  {
    id: "RAM-003", sector: 1, tier: 1, title: "Carta rejeitada",
    brief:
      "Uma carta interceptada pela T.U.R. nas primeiras semanas da Sexta Expedição de testes, direcionada a um atual funcionário da T.U.R.",
    artifacts: [
      { k: "text", label: "carta interceptada", v: "Bv svyub,\n\nFrv dhr ibpê aãb erpror zhvgnf pnegnf zvaunf, znf ibpê fnor pbzb fbh qvsípvy pbz nf cnynienf. Pbzb ibpê rfgá? Grz pbzvqb orz? Rh ernyzragr rfcreb dhr fvz. Frv dhr qrir rfgne hz pbhpb cerbphcnqb, znf n tragr gá orz ndhv sben. É hz pbhpb fhwb r ibpê bqvnevn n pbzvqn dhr n tragr pbzr, znf rz treny rfgnzbf orz, ivh? \n\nBorqrpr orm n Tynqbf, bx? Ryn ren zvaun nzvtn dhnaqb rh genonyunin qr thneqn nv. Ryn é orz tragvy. Ibpê qrir rfgne sryvm dhr aãb grz nythéz chknaqb frh cé ntben, aãb é?\n\nNf pbvfnf dhr rh snevn cen gr noençne znvf hzn irm..." },
    ],
    fields: ["Quem escreveu essa carta?"],
    hints: [
      "Uma pessoa rígida mas amorosa.",
      "Mulher.",
      "Tente usar +13 no texto inteiro — o terminal tem ROT13 e César.",
    ],
  },

  {
    id: "RAM-004", sector: 1, tier: 1, title: "Disco de vinil",
    brief:
      "Essas músicas... Elas tocam sem parar em todo lugar que eu vou. Tá começando a me irritar.",
    artifacts: [
      {
        k: "songs",
        label: "disco de vinil · duas faixas",
        tracks: [
          {
            name: "Still Life",
            meta: "faixa 01 · 00:32",
            src: "/arquivos/still_life.mp3",
          },
          {
            name: "Floral Frequencies",
            meta: "faixa 02 · 00:35",
            src: "/arquivos/floral_frequencies.mp3",
          },
        ],
      },
    ],
    fields: ["Quem estava gravando?"],
    hints: [
      "As duas faixas têm um recado escondido no espectrograma, não na letra.",
      "O recado de Still Life fala de alguém atrás de você; o de Floral Frequencies, de uma câmera na mão.",
      "Quem carrega a câmera de mão no corredor? O nome tem sete letras.",
    ],
  },

  {
    id: "RAM-005", sector: 1, tier: 1, title: "Andar 51",
    brief:
      "Um arquivo morto achado no banco de dados do Kali Minerva. Parece importante.",
    artifacts: [
      { k: "text", label: "arquivo morto", v: "50656c6f2071756520657520656e74656e64692c206f20616e6461722035312066756e63696f6e6120636f6d6f20756d612064696d656e73c3a36f20646520626f6c736f2c206f75206d656c686f722c20756d612044696d656e73c3a36f205472616e736974c3b37269612e20456c6120706f737375692065737061c3a76f20696e66696e69746f206d6173206ec3a36f20c3a920636f6e736964657261646120756d612064696d656e73c3a36f20656d2073692c20c3a9206d61697320616c676f20706f7274c3a174696c2064656e74726f20646f73207365727669646f7265732e0a0a4361636574652e2e2e2045752073656d70726520766920717565206120542e552e522e20706f737375c3ad6120756d612073616c61206465207365727669646f726573207175c3a26e7469636f73206d6173206575206e756e63612070656e7365692071756520656c6573206775617264617269616d20756d6120636f697361206465737361732e20456c6573207573616d20756d2073697374656d61206465206469766973c3a36f2065206d756c7469706c696361c3a7c3a36f20706172612067756172646172206f73206461646f7320206e6f2062616e636f206465206461646f732064656c65732074616d62c3a96d2e2050656c6f206a6569746f2c206361646120696e666f726d61c3a7c3a36f20636f6c6f63616461206cc3a120c3a920646976696469646120656d2076c3a1726961732070657175656e6173207061727465732c2063726970746f677261666120636f6d20756d6120636861766520717565206170656e617320656c65732074656d206520656e74c3a36f206469766964696461206520656d626172616c6861646120706172612063616461207365727669646f72206465206361646120726566c3ba67696f20652074616d62c3a96d2070726120756d2062616e636f206465206461646f732071756520656c657320706f737375656d206e6f2065737061c3a76f2e204120696465696120c3a92071756520736520756d20726566c3ba67696f20636169722c206ec3a36f206174726170616c686120656d206e6164612e2045206573736120706f727261207365727665206174c3a9206465206c6f636f6d6fc3a7c3a36f2e20456c657320706f64656d207472616e736974617220656e74726520726566c3ba67696f7320636f6d206973736f2070656c6f206a6569746f2e204d6520696d7072657373696f6e61206ec3a36f20746572656d20757361646f20636f6d2061204472612e204361726d696e652e2e2e2e0a0a53652062656d207175652070656c6f207175652074617661206573637269746f206ec3a36f2074696e686120756d61206d656e736167656d206e612054555220717565206ec3a36f20666f73736520646520c3b364696f206120656c612e2054616c76657a206ec3a36f2074656e68616d20666569746f20656c61207065676172206f20c3b46e696275732070617261206d617461722c206d617320636f6d2063657274657a612066697a6572616d206973736f2070656c6120696e636f6e76656e69c3aa6e6369612e20452074616d62c3a96d20707261206576697461722071756520656c6120666963617373652074c3a36f206365646f20636f6d20656c65732e0a0a4f6b2e2e2e20457520706f73736f206d6f6e74617220616c676f20646f207469706f206e61206d696e686120626173652e2053656775696e646f20612066c3b3726d756c61205b43524950544f4752414641444f5d" },
    ],
    fields: ["Quem odiamos?"],
    hints: [
      "Crie baseado no que sabe sobre Violetta Carmine.",
      "O texto está em hexadecimal; o terminal auxiliar decodifica.",
      "A T.U.R. não odeia o que teme — odeia o que a obriga a lembrar. O nome aparece no fim do arquivo.",
    ],
  },

  {
    id: "RAM-006", sector: 1, tier: 1, title: "O protocolo",
    brief: "Eu entendi...",
    artifacts: [
      {
        k: "image",
        label: "fotografia recuperada · 12×12",
        name: "RAM006",
        meta: "reorganize a imagem",
        src: "/arquivos/ram006.png",
        organizer: 12,
      },
    ],
    fields: ["Quem sou eu?"],
    hints: [
      "A imagem é uma folha de caderno: as peças com texto formam o recado.",
      "As peças pretas são todas iguais. Encaixe primeiro as linhas de texto.",
      "O recado fala de Kali 1. Quem escreveu é o outro. A resposta tem um número.",
    ],
  },

  /* ─────────────── SETOR 02 ─────────────── */
  {
    id: "RAM-007", sector: 2, tier: 2, title: "Tem alguém falando comigo",
    brief:
      "Eu não sei se é realmente ele... mas ele fica falando alguma coisa. Ele sempre aparece nos cantos falando algo... Eu não sei o que fazer.",
    artifacts: [
      {
        k: "morseAudio",
        label: "gravação",
        meta: "um sinal, não uma voz",
        phrase: "VaobccêdteafmgbhéimjtkálpmenrodpiqdrosntéuPvrwaxzyezraCbacrdleiftgohEiujtkelnmhnoorpoqdrasdtouavqwuxiypzoarbacndoesfegnhaidjakÉlbmonmovpeqrrusmtnuovvwoxryozsatbocPdoedfegmheiajjkuldmanroEpuqtrasvtauevmwuxmyazcaabscadeenfogrhmiejaknltmensodpaqqrusitUumvawpxeyrzgaubnctdaevfogchêicjoknlhmencoepDqerssit",
      },
    ],
    fields: ["Quem ele procura?"],
    hints: [
      "O som não é fala: são pulsos curtos e longos. Grave e reduza a velocidade se precisar.",
      "Depois de ler os pulsos, sobra uma letra extra entre cada letra da frase. O alfabeto entra em ordem e recomeça no fim.",
      "A resposta é um nome próprio. O primeiro nome é Desi.",
    ],
  },
  {
    id: "RAM-008", sector: 2, tier: 3, title: "Nem fudendo",
    brief:
      "Eu usei uma antena e achei um sinal estranho e alto pra porra. Só recebi um sinal e que porra é essa.",
    artifacts: [
      {
        k: "text",
        label: "sinal capturado",
        meta: "transcreva — não dá para copiar",
        copiavel: false,
        v: "++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++.[-]",
      },
    ],
    fields: ["O que a antena captou?"],
    hints: [
      "Não é texto comum: são oito comandos que mexem numa fita de memória. O terminal auxiliar agora aceita essa família.",
      "Transcreva o código e rode no decodificador. O resultado é uma frase curta.",
      "A frase começa com “Desista”. O resto é o que não existe.",
    ],
  },
  {
    id: "RAM-009", sector: 2, tier: 3, title: "Nunca fui bom em Artes",
    brief:
      "Achei uma sala onde tinha várias pinturas. Algumas eram famosas até. Outras... eu nunca ouvi falar. Tinha uma no meio que me chamou a atenção pela ironia. Espero saber algo dela depois.",
    artifacts: [
      { k: "image", label: "pintura", name: "RAM009.jpg", meta: "a imagem inteira", src: "/arquivos/RAM009.jpg" },
    ],
    fields: ["Qual é o centro?"],
    hints: [
      "A tela mostra o labirinto de Creta. O fio de Ariadne está ali, mas o centro não é o minotauro.",
      "O labirinto fica na ilha de Creta. O centro administrativo da ilha tem um nome que vem de Héracles.",
      "A resposta é uma cidade. Começa com H e tem acento no ão.",
    ],
  },
  {
    id: "RAM-010", sector: 2, tier: 4, title: "Novo sinal",
    brief:
      "Recebi um sinal criptografado da antena. Essa é nova. É o primeiro sinal que eu recebo desde que vim pra cá. Vou deixar ele sendo gravado enquanto exploro aquela casa denovo. Quando chegar eu tento descriptografar.",
    artifacts: [
      {
        k: "sinal",
        label: "receptor",
        meta: "sintonize para liberar a gravação",
        hex: "44 65 74 65 63 74 61 64 6f 3a 20 4d 6f 76 69 6d 65 6e 74 6f 20 64 61 20 42 61 73 65 20 65 6d 20 31 20 6d 65 74 72 6f 2e 0a 53 69 6e 61 69 73 20 56 69 74 61 69 73 3a 20 44 65 73 61 70 61 72 65 63 69 64 6f 0a 4c 6f 63 61 6c 69 7a 61 c3 a7 c3 a3 6f 3a 20 44 69 6d 65 6e 73 c3 a3 6f 20 44 65 73 63 6f 6e 68 65 63 69 64 61 0a 49 44 20 64 61 20 53 65 73 73 c3 a3 6f 3a 20 4d 69 6e 33 72 76 34",
      },
    ],
    fields: ["Qual o ID da Sessão?"],
    hints: [
      "O receptor é o mesmo do acesso antecipado: oito pares, uma faixa estreita. Sintonize e mantenha.",
      "O que sai depois é um sinal de pulsos. Ele não está em texto — está em pares de dígitos.",
      "O último campo do relatório é o ID. Ele tem letra e número.",
    ],
  },
  {
    id: "RAM-011", sector: 2, tier: 4, title: "Se a Eris estivesse aqui...",
    brief:
      "Achei uma sala nova... Agora parece ter várias coisas de química. A sala tava cheia de frascos, mas quando eu verifiquei, o líquido dentro era diferente do rótulo. No rótulo do Tálio, tinha Erbio. Na do Estanho, tinha Rubídio. Não to entendendo nada.... Tem um quadro com umas fórmulas escritas. Vou tentar ver o que é depois.",
    artifacts: [
      {
        k: "text",
        label: "armário 13",
        meta: "quadro de elementos",
        v: "QUADRO DE AMOSTRAS — ARMÁRIO 13\nRÓTULO (Z)          CONTEÚDO (Z)\nTl Tálio (81)       Er Érbio (68)\nSn Estanho (50)     Rb Rubídio (37)\nRf Rutherfórdio (104) Pa Protactínio (91)\nMd Mendelévio (101) Ra Rádio (88)\nOg Oganessônio (118) Db Dúbnio (105)\nHo Hólmio (67)      Xe Xenônio (54)\n\n— o rótulo mente por 13. o conteúdo é o que vale.\n— quatro símbolos, na ordem do armário, formam a palavra.",
      },
    ],
    fields: ["Qual efeito evitar no Protocolo?"],
    hints: [
      "Compare o rótulo com o conteúdo: o número atômico de cima é sempre 13 maior que o de baixo.",
      "Os quatro símbolos de baixo, na ordem do armário, formam uma palavra. O primeiro é Pa e o segundo é Ra.",
      "A palavra é o nome do efeito que o Protocolo precisa evitar. Em português, é uma palavra só.",
    ],
  },
  {
    id: "RAM-012", sector: 2, tier: 5, title: "Efeito Droste",
    brief:
      "Eu recebi uma notificação de uma mensagem recebida pela antena. Me surpreendeu mais o Carlito saber alguma coisa de tecnologia do que realmente receber uma mensagem. Era só uma foto. Pensei que ele tava tentando se comunicar de alguma forma mas ele não respondeu depois. Que cara estranho.... Se for mesmo um cara e não o senhor vazio que te mata e foda-se.",
    artifacts: [
      {
        k: "image",
        label: "fotografia",
        name: "ram012.jpg",
        meta: "baixe · renomeie para .zip · 5 fotos",
        src: "/arquivos/ram012.jpg",
      },
    ],
    fields: ["Onde nós estamos?"],
    hints: [
      "A imagem é maior do que parece. O fim do arquivo não é o fim da imagem.",
      "Renomeie para .zip e abra. Dentro há uma pasta com cinco fotos e nomes estranhos.",
      "Ordene pelas fotos pelo nome. O metadado “Artist” de cada uma tem uma frase. A última fecha o diagnóstico.",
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
      "Uma transmissão curta, interrompida. Duas palavras, separadas por um silêncio mais longo.",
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
    id: "RAM-023", sector: 4, tier: 5, title: "O que ninguém olha",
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
      "A chave é o sobrenome do diretor — o mesmo que assina o selo do setor 01. Sem a chave, o texto é ruído; com ela, é uma frase.",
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
      "Sete bytes. Um único byte de chave foi aplicado a todos eles. A chave não é dada — mas o texto resultante é uma palavra.",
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
      "Um PIN de quatro dígitos foi passado por um hash antes de ser arquivado. O digest sobreviveu; o número, não. São dez mil possibilidades.",
    artifacts: [{ k: "text", label: "digest", v: "b6f6b6715fae0829" }],
    fields: ["PIN de quatro dígitos"],
    hints: [
      "São só 10.000 combinações — um laço de dois segundos resolve.",
      "O digest completo é o SHA-256 do PIN em texto, sem sal, sem espaço.",
      "Começa com 7 e termina com 4.",
    ],

  },
  {
    id: "RAM-030", sector: 5, tier: 5, title: "Duas letras",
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
      "Setor 01: quem acordou no gravador. Setor 02: o centro do labirinto. Setor 03: o ramal.",
      "Setor 04: o código do QR (022). Setor 05: o código do manuscrito. Setor 06: o intervalo em anos.",
    ],

  },
];

export const PUZZLE_BY_ID = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));

export const sectorOf = (p) => SECTORS.find((s) => s.n === p.sector);

export const puzzlesOfSector = (n) => PUZZLES.filter((p) => p.sector === n);
