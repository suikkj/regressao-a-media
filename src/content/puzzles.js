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
      "O outro lado do labirinto. A pergunta que o índice não responde: onde nós estamos? O que se recupera aqui não é registro civil: é o que sobrou de alguém que talvez nunca tenha estado vivo.",
  },
  {
    n: 3,
    code: "SETOR 03",
    name: "Antigas Gravações, Novas Histórias",
    tier: [3, 4],
    state: "corrompido",
    intro:
      "O corredor norte guardou mais do que áudio: livros, sinais e mensagens que não chegaram inteiras. Cada uma exige uma leitura diferente — e nenhuma entrega a resposta de graça.",
  },
  {
    n: 4,
    code: "SETOR 04",
    name: "Dados ausentes",
    tier: [3, 5],
    state: "ausente",
    intro:
      "Nunca chegou ao núcleo. Não há índice deste setor — só fragmentos que outras pessoas deixaram em outros lugares.",
  },
  {
    n: 5,
    code: "SETOR 05",
    name: "Arquivo morto",
    tier: [4, 5],
    state: "recuperado",
    intro:
      "O que restou depois que o índice desistiu de indexar.",
  },
  {
    n: 6,
    code: "SETOR 06",
    name: "O que insiste em voltar",
    tier: [5, 5],
    state: "selado",
    intro:
      "Os marcos e o que sempre retorna. Este setor não esconde nada novo: ele cobra o que você já viu. É aqui que o sonho admite, sem pudor, que está repetindo.",
  },
];

export const PUZZLES = [
  /* ─────────────── SETOR 01 ─────────────── */
  {
    id: "RAM-001", sector: 1, tier: 1, title: "Eu… morri?",
    brief:
      "O primeiro pensamento quando cheguei nesse local.",
    artifacts: [
      { k: "text", label: "fita do gravador", v: ". ..- -- --- .-. .-. .. / . ..- / -. .- --- / ... . .. / ... . / . ..- / . -. - . -. -.. .. / -- ..- .. - --- / -... . -- --- -. -.. . / . ..- / - --- / --.- ..- . / -.. --- .-. / -.. . / -.-. .- -... . -.-. .-" },
    ],
    fields: ["Quem sou eu?"],
    hints: [
      "A fita não foi feita para ser ouvida; ela marca um ritmo.",
      "Separe os grupos e leia cada padrão como uma letra; o espaço é pontuação.",
      "Use a família Morse do terminal auxiliar; o resultado é um nome.",
    ],
  },

  {
    id: "RAM-002", sector: 1, tier: 1, title: "Esse som…",
    brief:
      "Eu to escutando um negócio lá longe.",
    artifacts: [
      {
        k: "morseAudio",
        label: "captura do canal",
        meta: "gerado no navegador · WAV",
        phrase: "Não existe saída de um sonho.",
      },
    ],
    fields: ["Onde ele está?"],
    hints: [
      "O som não é fala: é uma sequência de pulsos.",
      "Cada grupo de pulsos forma uma letra; o espaçamento separa palavras.",
      "Transcreva com a família Morse e leia o lugar que a frase descreve.",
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
      "A fita está protegida por uma troca de letras, não por números.",
      "O deslocamento é pequeno e simétrico; o texto inteiro passou pela mesma máquina.",
      "Use ROT13 ou César no terminal e leia a descrição como uma pessoa.",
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
            name: "Floral",
            meta: "faixa 02 · 00:35",
            src: "/arquivos/floral.mp3",
          },
        ],
      },
    ],
    fields: ["Quem estava gravando?"],
    hints: [
      "Não é a letra que importa: o desenho das frequências.",
      "Cada faixa carrega uma frase diferente; uma fala de quem segue, outra de quem filma.",
      "Abra o espectrograma das duas faixas e cruze as duas descrições.",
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
      "O texto não está em letras; está em pares.",
      "O arquivo esconde um nome no fim, e o começo explica por que a T.U.R. o evita.",
      "Decodifique o hexadecimal no terminal e leia o fim do arquivo.",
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
        meta: "fotografia recuperada",
        src: "/arquivos/ram006.png",
        organizer: 12,
      },
    ],
    fields: ["Quem sou eu?"],
    hints: [
      "A folha foi cortada; as peças com texto contam a história.",
      "As peças pretas são intercambiáveis; monte primeiro as linhas escritas.",
      "Quando a conversa fizer sentido, observe quem responde — não quem começa.",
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
        meta: "sinal recebido",
        phrase: "VaobccêdteafmgbhéimjtkálpmenrodpiqdrosntéuPvrwaxzyezraCbacrdleiftgohEiujtkelnmhnoorpoqdrasdtouavqwuxiypzoarbacndoesfegnhaidjakÉlbmonmovpeqrrusmtnuovvwoxryozsatbocPdoedfegmheiajjkuldmanroEpuqtrasvtauevmwuxmyazcaabscadeenfogrhmiejaknltmensodpaqqrusitUumvawpxeyrzgaubnctdaevfogchêicjoknlhmencoepDqerssit",
      },
    ],
    fields: ["Quem ele procura?"],
    hints: [
      "O áudio não é voz: é uma sequência de pulsos curtos e longos.",
      "Depois de transcrever, sobra uma letra entre cada letra; o alfabeto anda em ordem.",
      "Leia os pulsos, remova o preenchimento e procure o nome próprio que já apareceu no arquivo.",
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
        meta: "não copiável",
        copiavel: false,
        v: "++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.[-]",
      },
    ],
    fields: ["O que a antena captou?"],
    hints: [
      "Oito comandos mexem numa fita; o resultado não é um nome.",
      "Transcreva o código e execute no decodificador; a saída é uma ordem curta.",
      "A ordem é uma negativa em português; leia a frase inteira.",
    ],
  },
  {
    id: "RAM-009", sector: 2, tier: 3, title: "Nunca fui bom em Artes",
    brief:
      "Achei uma sala onde tinha várias pinturas. Algumas eram famosas até. Outras... eu nunca ouvi falar. Tinha uma no meio que me chamou a atenção pela ironia. Espero saber algo dela depois.",
    artifacts: [
      { k: "image", label: "pintura", name: "RAM009.jpg", meta: "acervo", src: "/arquivos/RAM009.jpg" },
    ],
    fields: ["Qual é o centro?"],
    hints: [
      "A tela mostra um labirinto, mas o centro não é o monstro.",
      "O fio de Ariadne leva a uma cidade, não a um palácio.",
      "Procure a capital administrativa de Creta; o nome em português difere do mapa em inglês.",
    ],
  },
  {
    id: "RAM-010", sector: 2, tier: 4, title: "Novo sinal",
    brief:
      "Recebi um sinal da antena. Essa é nova. É o primeiro sinal que eu recebo desde que vim pra cá. Vou deixar ele sendo gravado enquanto exploro aquela casa de novo. Quando chegar eu tento entender.",
    artifacts: [
      {
        k: "sinal",
        label: "receptor",
        meta: "captura bruta",
        hex: "44 65 74 65 63 74 61 64 6f 3a 20 4d 6f 76 69 6d 65 6e 74 6f 20 64 61 20 42 61 73 65 20 65 6d 20 31 20 6d 65 74 72 6f 2e 0a 53 69 6e 61 69 73 20 56 69 74 61 69 73 3a 20 44 65 73 61 70 61 72 65 63 69 64 6f 0a 4c 6f 63 61 6c 69 7a 61 c3 a7 c3 a3 6f 3a 20 44 69 6d 65 6e 73 c3 a3 6f 20 44 65 73 63 6f 6e 68 65 63 69 64 61 0a 49 44 20 64 61 20 53 65 73 73 c3 a3 6f 3a 20 4d 69 6e 33 72 76 34",
      },
    ],
    fields: ["Qual o ID da Sessão?"],
    hints: [
      "O receptor é o mesmo do acesso forçado; oito pares, uma faixa estreita.",
      "O que sai depois são pares de dígitos, não uma frase.",
      "O último campo do relatório é o ID; ele mistura letra e número.",
    ],
  },
  {
    id: "RAM-011", sector: 2, tier: 4, title: "Se a Eris estivesse aqui...",
    brief:
      "Achei uma sala nova... Agora parece ter várias coisas de química. A sala tava cheia de frascos, mas quando eu verifiquei, o líquido dentro era diferente do rótulo. No rótulo do Tálio, tinha Erbio. Na do Estanho, tinha Rubídio. Não to entendendo nada.... Tem um quadro com umas fórmulas escritas. Vou tentar ver o que é depois",
    artifacts: [
      {
        k: "text",
        label: "Armário 13",
        v: "Rutherfórdio\nMendelévio\nOganessônio\nHólmio",
      },
    ],
    fields: ["Qual efeito evitar no Protocolo?"],
    hints: [
      "O armário tem quatro nomes; o 13 é a chave que liga o rótulo ao conteúdo.",
      "Cada nome é um elemento. Subtraia 13 do número atômico e leia os símbolos resultantes.",
      "Os símbolos não fecham uma palavra comum; o efeito é o nome que o Protocolo dá ao que se contradiz.",
    ],
  },
  {
    id: "RAM-012", sector: 2, tier: 5, title: "A última foto",
    brief:
      "Eu recebi uma notificação de uma mensagem recebida pela antena. Me surpreendeu mais o Carlito saber alguma coisa de tecnologia do que realmente receber uma mensagem. Era só uma foto. Pensei que ele tava tentando se comunicar de alguma forma mas ele não respondeu depois. Que cara estranho.... Se for mesmo um cara e não o senhor vazio que te mata e foda-se.",
    artifacts: [
      {
        k: "image",
        label: "fotografia",
        name: "ram012.jpg",
        meta: "JPEG",
        src: "/arquivos/ram012.jpg",
      },
    ],
    fields: ["Onde nós estamos?"],
    hints: [
      "A imagem é maior do que o arquivo mostra.",
      "O fim do arquivo esconde outra coisa; renomeie e abra como arquivo compactado.",
      "Dentro há fotos com nomes estranhos; ordene e leia o metadado Artist de cada uma.",
    ],
  },

  /* ─────────────── SETOR 03 ─────────────── */
  {
    id: "RAM-013", sector: 3, tier: 3, title: "Novo interlocutor",
    brief:
      "Opa! Achei essa conexão perdida por aqui então vou usar esse chat pra anotar umas coisas que achei aqui, fecho? Cara, basicamente, eu to bem fudido KKKKKKKKKK falando sério, não tenho ideia de onde eu tô e depois de umas coisas bizarras que eu passei ainda to tentando me recuperar, mas a gente vai superando né não? Levei um tempo até me reacostumar a tocar na grama mas, basicamente, eu to andando por ai faz um tempo e não achei nada demais no primeiro andar. O segundo parece ter vários livros diferentes mas quando eu abro todos eles tão vazios. Bom, praticamente.\n\nTodos os livros que eu abro sempre com um código esquisito e algo como uma linha para se escrever algo.\n\n\nO livro 1316629740, lançado em 21 de Setembro de 2011 às 18:29, pedia 3 coisas:\n\nUma porcentagem, \nQuantos milhões era a aposta,\nQuantos hospitais tinha.\n\nNo começo eu não entendi nada, mas depois de procurar em alguns jornais, eu entendi que\nA porcentagem era 3,75%\nA aposta era 31 milhões\nE tinham 6 hospitais.\n\nDepois que descobri como procurar, ficou bem fácil. Precisei voltar um pouco pra essa época mas entendi. Pera, eu vi alguém. Um cara com o rosto manchado. Deixa eu ir lá falar com ele.",
    artifacts: [
      { k: "text", label: "livro 1316629740 · carimbo", v: "G1=1378061220" },
    ],
    fields: ["Nome completo do avô de Carlito"],
    hints: [
      "A sequência de número é um unix timestamp",
      "G1 se refere ao site G1.",
      "As informações que o livro pedia eram reportagens do G1 da época que o timestamp mostrava. A reportagem foi editada em 1378124820.",
    ],
    semRecompensa: true,
  },
  {
    id: "RAM-014", sector: 3, tier: 3, title: "Sinal estranho",
    brief:
      "Depois que eu perdi o cara manchada de vista, eu tentei usar meu tablet pra me conectar com alguma coisa aqui. Eu tava sem muita esperança de que ia dar certo até eu entrar no aplicativo de rádio e detectar uma frequência estranha. Eu coloquei meu fone pra escutar, mas eu não conseguia entender o que tava sendo falado. Os dois lados do fone eram diferentes. Eu gravei o áudio pra resolver depois.",
    artifacts: [
      { k: "audio", src: "/arquivos/RAM-014.wav", name: "EscutetucsE", meta: "1.5 MB · WAV 44.1 kHz estéreo · 8 s" },
    ],
    fields: ["Coordenadas"],
    hints: [
      "O arquivo não foi feito para ser ouvido no centro. Separe os canais e escute cada lado.",
      "São três trechos em línguas diferentes. O metadado do arquivo aponta os países, mas não diz o que fazer com eles.",
      "Use os códigos +63, +86 e +39 para identificar as línguas; cada trecho entrega um eixo e um valor. Monte X, Y e Z.",
    ],
  },
  {
    id: "RAM-015", sector: 3, tier: 3, title: "Adivinhe fora",
    brief:
      "Ok, alguma coisa com certeza não tá certa. Eu fico recebendo vários alertas no meu tablet e eu nem sei da onde vem. Alguns deles tentaram me enviar fotos mas o meu tablet negou falando que era vírus. (???????) Eu não ligo muito pra perder as coisas que eu tenho salvo nele então eu aceitei uma e... não tinha PORRA NENHUMA. Me avisando atoa essa merda. Vou até mandar. Vai que a porra do cara manchada ve a imagem e sabe o que é. Parece ter um quadradinhos estranhos nela.",
    artifacts: [
      {
        k: "image",
        src: "/arquivos/RAM-015.png",
        name: "RAM-015.png",
        meta: "943×944 · PNG · 12×12",
        organizer: 12,
        download: "/arquivos/RAM-015.ppm",
        downloadName: "RAM-015.ppm",
      },
    ],
    fields: ["O que causa?"],
    hints: [
      "Fale como o dup.",
      "Talvez você tenha que mudar a ordem das palavras",
      "Procure sobre Out Guess no google",
    ],
    semRecompensa: true,
  },
  {
    id: "RAM-016", sector: 3, tier: 4, title: "Ponto risco ponto risco",
    brief:
      "Porra mas só tem sinal de antena nessa merda? Eu queria pelo menos gravar uma coisa resenha mas tudo que eu recebo é umas coisa e um \"Kali\". Quero saber de você não filhote desgruda filho. Mandando aúdio ainda o carentão. Nem vou baixar. Deve tá tocando até agora essa merda",
    artifacts: [],
    fields: ["Código"],
    hints: [
      "É um código morse, mas estranho.",
      "Esse código está invertido.",
      "Parece algo bíblico e esperançoso.",
    ],
  },
  {
    id: "RAM-017", sector: 3, tier: 4, title: "Desbloqueando",
    brief:
      "Oito provas. Nenhuma pergunta. A última porta não abre com resposta — abre com trabalho.",
    artifacts: [
      { k: "provas", label: "sequência de desbloqueio", meta: "8 provas · sem transcrição" },
    ],
    fields: [],
    hints: [
      "Não há resposta para digitar. Há uma sequência para concluir.",
      "A ordem não é a do índice: cada prova fecha a anterior e abre a seguinte.",
      "Quando as oito fecharem, o pacote se resolve sozinho e o próximo abre.",
    ],
    semResposta: true,
    semRecompensa: true,
  },
  {
    id: "RAM-018", sector: 3, tier: 4, title: "Corrompido",
    brief:
      "PERA PERA PERA PERA. PELO JEITO TEM COMO SE COMUNICAR COM O LADO DE FORA. OI LADO DE FORA. É POUCO CARACTER ENTÃO VOU ENVIAR UMA IMAGEM COM UMA MENSAGEM MAIOR. https://imgur.com/a/[CORROMPIDO]",
    artifacts: [
      {
        k: "image",
        src: "/arquivos/ram018_suporte.png",
        name: "ram018_suporte.png",
        meta: "1440×900 · PNG · suporte óptico",
      },
    ],
    fields: ["O que eu me tornei?"],
    hints: [
      "A imagem não é para ser lida como texto. O conteúdo está no código, e o código não se anuncia.",
      "É um código industrial, não um QR. Leitores comuns não reconhecem o padrão.",
      "Identifique a simbologia BC412, leia o valor e use-o no endereço do álbum do Imgur. O resto do caminho está fora do arquivo.",
    ],
    semRecompensa: true,
  },

  /* ─────────────── SETOR 04 ─────────────── */
  {
    id: "RAM-019", sector: 4, tier: 3, title: "Andar 51",
    brief:
      "Cada refúgio guardou um pedaço. Nenhum deles sabe o que guarda. Os arquivos voltaram, mas não voltaram vazios.",
    artifacts: [
      { k: "file", src: "/arquivos/s4/labirinto.jpg", name: "labirinto.jpg", meta: "93 KB · JPEG" },
      { k: "file", src: "/arquivos/s4/sinal.wav", name: "sinal.wav", meta: "1,5 MB · WAV" },
      { k: "file", src: "/arquivos/s4/protocolo.png", name: "protocolo.png", meta: "60 KB · PNG" },
      { k: "file", src: "/arquivos/s4/foto.jpg", name: "foto.jpg", meta: "1,7 MB · JPEG" },
      { k: "file", src: "/arquivos/s4/cancao.wav", name: "cancao.wav", meta: "1,9 MB · WAV" },
      { k: "file", src: "/arquivos/s4/andar51.txt", name: "andar51.txt", meta: "86 B · TXT" },
    ],
    fields: ["Quem é o criador?"],
    hints: [
      "Você conhece estes arquivos. Desta vez, olhe o que há neles além da imagem e do som.",
      "Cada pedaço é um ponto (x:y). Não precisa dos cinco: repare no que o texto diz sobre quantos bastam e quantas vezes a curva dobra.",
      "É um segredo repartido pelo método de Shamir. Reconstrua o valor em x = 0 usando o módulo, depois leia o número como texto.",
    ],
  },
  {
    id: "RAM-020", sector: 4, tier: 3, title: "O Livro Que Nós Somos",
    brief:
      "Um livro sem páginas. Só números, e uma linha que não se lê. Releia o que já foi seu.",
    artifacts: [
      { k: "file", src: "/arquivos/s4/livro.txt", name: "livro.txt", meta: "83 B · TXT" },
    ],
    fields: ["Do que somos feitos?"],
    hints: [
      "O livro você já leu: ele foi se abrindo cada vez que você acertou.",
      "Cada par aponta um pacote e a posição de uma palavra na recompensa dele. De cada palavra, só o começo importa.",
      "As iniciais formam uma palavra. Ela é a chave que abre a última linha, numa cifra antiga de chave repetida.",
    ],
  },
  {
    id: "RAM-021", sector: 4, tier: 4, title: "O Que Sobra",
    brief:
      "Uma música toca no labirinto. Os dois lados dela quase concordam. O que os dois lados concordam não importa.",
    artifacts: [
      { k: "file", src: "/arquivos/s4/sobra.wav", name: "sobra.wav", meta: "49,9 MB · WAV" },
    ],
    fields: ["Quem está preso aqui?"],
    hints: [
      "Ouça os dois lados separadamente. O que acontece se um anular o outro?",
      "O que sobra não é música. Já foi assim que se mandaram fotografias pelo rádio (modo Martin M1).",
      "Entre pelo verde e siga até o vermelho. Só as letras no caminho certo falam; os becos mentem.",
    ],
  },
  {
    id: "RAM-022", sector: 4, tier: 4, title: "Regressão à Média",
    brief:
      "Quarenta medições do mesmo instante. Nenhuma diz nada sozinha.",
    artifacts: [
      { k: "file", src: "/arquivos/s4/amostras.zip", name: "amostras.zip", meta: "19,2 MB · ZIP" },
    ],
    fields: ["Qual foi o efeito indesejado?"],
    hints: [
      "Uma medição sozinha é quase só ruído. O que o nome do pacote sugere fazer com quarenta?",
      "Faça a média pixel a pixel e aumente o contraste. Se ainda não der para ler, alguém não pertence ao grupo.",
      "Nem todas foram medidas no mesmo dia. Confira os dados de criação de cada arquivo antes de fazer a média.",
    ],
  },
  {
    id: "RAM-023", sector: 4, tier: 5, title: "Nunca fui bom em artes também",
    brief:
      "Fotografei a parede da caverna e só saiu chiado. A textura que veio junto também é chiado. Quem pintou não usava o nosso alfabeto, mas desenhava o que escrevia.",
    artifacts: [
      { k: "image", src: "/arquivos/s4/parede.png", name: "parede.png", meta: "69 KB · PNG" },
      { k: "image", src: "/arquivos/s4/textura.png", name: "textura.png", meta: "69 KB · PNG" },
    ],
    fields: ["De quem eram os vídeos da caverna?"],
    hints: [
      "Sozinhas, a parede e a textura são chiado. Juntas, o que é igual desaparece.",
      "Os desenhos têm nome, e o pintor escreveu esse nome embaixo de cada um. Comece pelos mais fáceis.",
      "Monte o seu alfabeto com as três legendas e aplique ao texto de baixo. O que faltar, complete pelo sentido.",
    ],
  },
  {
    id: "RAM-024", sector: 4, tier: 5, title: "O Protocolo",
    brief:
      "Onze lembranças fora de ordem, cada uma com um número. O protocolo sabe a ordem em que aconteceram.",
    artifacts: [
      { k: "file", src: "/arquivos/s4/protocolo.txt", name: "protocolo.txt", meta: "730 B · TXT" },
    ],
    fields: ["Qual foi o efeito indesejado?"],
    hints: [
      "Antes das letras, descubra a ordem. Comece por uma pista e vá encaixando as outras ao redor dela.",
      "Cada número aponta uma posição dentro da resposta que você deu àquele pacote. Espaços e pontos não contam.",
      "Na ordem de registro, uma letra por lembrança forma um nome em duas palavras.",
    ],
  },

  /* ─────────────── SETOR 05 ─────────────── */
  {
    id: "RAM-025", sector: 5, tier: 4, title: "O pacote",
    brief:
      "Um pacote recuperado do arquivo.",
    artifacts: [{ k: "text", label: "pacote", v: "UTBsSFFWSlNRUT09" }],
    fields: ["Nome do refúgio"],
    hints: [
      "O texto parece cortado, mas está codificado em camadas.",
      "A primeira decodificação ainda deixa texto codificado; repita o processo.",
      "O resultado é um lugar; procure o refúgio dos portões e das expedições.",
    ],

  },
  {
    id: "RAM-026", sector: 5, tier: 5, title: "Lacre rompido",
    brief:
      "Um PNG de 551 KB que abre normalmente.",
    artifacts: [
      { k: "file", src: "/arquivos/lacre.png", name: "lacre.png", meta: "551 KB · PNG" },
      { k: "doc", id: "d17" },
    ],
    fields: ["Código do manuscrito"],
    hints: [
      "O arquivo é dois formatos ao mesmo tempo; o fim do PNG não é o fim.",
      "Depois do marcador final da imagem há outro arquivo; tente abrir o PNG como compactado.",
      "Dentro há um manuscrito com uma linha em maiúsculas; leia o código.",
    ],

  },
  {
    id: "RAM-027", sector: 5, tier: 5, title: "O texto do índice",
    brief:
      "Um texto curto recuperado do índice.",
    artifacts: [{ k: "text", label: "pacote 027", v: "AXNHIVOHWYXR" }],
    fields: ["Frase decodificada (sem espaços)"],
    hints: [
      "A chave é um nome próprio de sete letras.",
      "A cifra soma letras; o nome da chave já apareceu no arquivo.",
      "Use Vigenère no terminal e leia a frase que fala de repetição.",
    ],

  },
  {
    id: "RAM-028", sector: 5, tier: 5, title: "Os bytes",
    brief:
      "Sete bytes recuperados de um pacote.",
    artifacts: [{ k: "text", label: "bytes", v: "7C 63 6D 63 6B" }],
    fields: ["Palavra decodificada"],
    hints: [
      "O arquivo foi embaralhado com um único byte; teste o intervalo inteiro.",
      "Quando o texto ficar legível, você achou a chave.",
      "A chave é 42; o resultado é quem caminha sob o Vazio.",
    ],

  },
  {
    id: "RAM-029", sector: 5, tier: 5, title: "Selo numérico",
    brief:
      "Um PIN de quatro dígitos foi arquivado. O número não sobreviveu.",
    artifacts: [{ k: "text", label: "resíduo", v: "b6f6b6715fae0829" }],
    fields: ["PIN de quatro dígitos"],
    hints: [
      "São dez mil possibilidades; um laço resolve.",
      "O hash é do PIN em texto, sem sal e sem espaço.",
      "Compare o digest e leia o número; não confie no primeiro palpite.",
    ],

  },
  {
    id: "RAM-030", sector: 5, tier: 5, title: "Cinco grupos",
    brief:
      "Cinco grupos de cinco letras.",
    artifacts: [{ k: "text", label: "pacote 030", v: "ABAAA AAABB AAAAA AAABB AABAA" }],
    fields: ["Palavra decodificada"],
    hints: [
      "Cada letra é um padrão de cinco sinais; não é Morse.",
      "Agrupe em cinco e traduza os sinais para o alfabeto.",
      "A palavra é o que a RAM não consegue medir.",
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
      "O índice dá duas datas; a pergunta é a diferença.",
      "Subtraia a descoberta do ano corrente.",
      "O resultado é um intervalo de anos com quatro dígitos.",
    ],

  },
  {
    id: "RAM-032", sector: 6, tier: 5, title: "A média",
    brief:
      "Seis números recuperados de seis pacotes diferentes. O índice quer um número só.",
    artifacts: [
      { k: "text", label: "amostras", v: "12 · 44 · 07 · 91 · 23 · 18" },
      { k: "doc", id: "d11" },
    ],
    fields: ["Média aritmética"],
    hints: [
      "São vários valores; o resultado não é inteiro.",
      "Some tudo e divida pela quantidade.",
      "A soma já foi feita; o resto é aritmética.",
    ],

  },
  {
    id: "RAM-033", sector: 6, tier: 5, title: "Quem assinou",
    brief:
      "O relatório de investigação sobre o abandono tem autor. O índice quer o sobrenome de quem escreveu.",
    artifacts: [{ k: "doc", id: "d1" }],
    fields: ["Sobrenome do investigador"],
    hints: [
      "A resposta está no rodapé, não no corpo.",
      "O relatório é assinado por Minadiel ______.",
      "O sobrenome tem oito letras e começa com a mesma letra de câmera.",
    ],

  },
  {
    id: "RAM-034", sector: 6, tier: 5, title: "A carta 87",
    brief:
      "O lote tem 86 cartas. A pergunta é sobre a 87ª.",
    artifacts: [{ k: "doc", id: "d7" }],
    fields: ["Responsável pela apreensão"],
    hints: [
      "A resposta está na última linha da tabela.",
      "São três letras, com pontos entre elas.",
      "É a sigla da organização que construiu os refúgios.",
    ],

  },
  {
    id: "RAM-035", sector: 6, tier: 5, title: "Dias fora",
    brief:
      "Dois sobreviventes, dois números diferentes.",
    artifacts: [{ k: "doc", id: "d1" }],
    fields: ["Soma dos dias"],
    hints: [
      "Dois sobreviventes, dois tempos; some.",
      "Otto viveu 49 dias; Claire, 13.",
      "O total está entre 60 e 65.",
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
      "Cada campo é uma resposta que abriu um pacote importante do setor.",
      "Os seis campos vêm de setores diferentes; releia os selos, não as pistas.",
      "Use as respostas dos pacotes 001, 009, 015, 022, 026 e 031; a ordem é a do índice.",
    ],

  },
];

export const PUZZLE_BY_ID = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));

export const sectorOf = (p) => SECTORS.find((s) => s.n === p.sector);

export const puzzlesOfSector = (n) => PUZZLES.filter((p) => p.sector === n);
