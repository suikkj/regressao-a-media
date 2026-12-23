/**
 * ESCADA DE ENIGMAS — 54 pacotes, 6 setores, dificuldade crescente.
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
    name: "O Pesadelo de uma Sonhadora",
    tier: [1, 5],
    state: "recuperado",
    intro:
      "O diário de Goatbela Narciso, escrito enquanto ela desce o labirinto e digitalizado no comunicador. Ela não veio procurar saída: veio ver o que o lugar esqueceu.",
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
    id: "RAM-501", sector: 5, tier: 1, title: "Nova Interlocura",
    brief:
      "AHOY HOY! Eu recebi uma mensagem no meu comunicador toda sinistra falando \"Você não deveria estar aqui. Você não sente falta da sua mãe? Eu sei que você preferia estar com ela agora.\" Mas sinceramente, QUE SE FODA :3.\n\nCansei de ficar lidando com vozinha sinistra que não faz nada. Ou me mata logo ou para de me encher o saco! Enfim, EU VI ALGUÉM!! A voz parecia a do Carlito mas eu não sei. Nos vídeos ele era uma figura amedrontadora preta então eu não sei se ele é daquela cor mesmo ou se aquele magrelo branco é o Carlito mas já é um caminho!\n\nNovamente vou deixar vocês a par da situação! Quem são vocês, me perguntam? Meus expectadores imaginários. Se tiver alguém realmente lendo isso eu ficaria surpresa. Enfim, BAIBAI <3",
    artifacts: [
    ],
    fields: ["Ahoy Hoy?"],
    hints: [
      "Ela cumprimenta como quem atende um telefone que ainda nem foi inventado.",
      "Responda do mesmo jeito que ela chegou.",
      "Duas palavras, as primeiras que ela gritou.",
    ],
    semRecompensa: true,
  },
  {
    id: "RAM-502", sector: 5, tier: 3, title: "Primeiro Passo",
    brief:
      "Labirinto, etc. Você já sabe o esquema. Saída.... Nem deve ter uma. Quem me colocaria em um labirinto se tivesse alguma saída? O maníaco da diversão? O famoso Zé Comédia? Vou ver o que tem por aqui e se por acaso meu inimigo for o Palhaço Parati e tiver uma saída, é lucro! Pelo que eu entendi aqui, tem algumas etapas. Tem alguém que fala na sua cabeça para te deixar inseguro e aparece alguém que você conhecia na sua vida para te motivar a buscar ela, como se te motivasse a não sair daqui e, pelo contrário, motivasse você a continuar andando. Eu sou desapegada então por mais que eu queira conhecer pessoalmente o Carlito, não vou ir atrás do Skinwalkertron 8000.\n\nEu achei esses papeis aqui e vou digitalizar com meu comunicador e deixar salvo aqui. Bom que vou pensando enquanto ando por aqui.",
artifacts: [
      { k: "file", src: "/arquivos/s5/RAM-502_livro_de_emprestimos.txt", name: "RAM-502_livro_de_emprestimos.txt", meta: "3 KB · TXT" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_01.png", name: "RAM-502_folha_01.png", meta: "22 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_02.png", name: "RAM-502_folha_02.png", meta: "22 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_03.png", name: "RAM-502_folha_03.png", meta: "23 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_04.png", name: "RAM-502_folha_04.png", meta: "23 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_05.png", name: "RAM-502_folha_05.png", meta: "22 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_06.png", name: "RAM-502_folha_06.png", meta: "23 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_07.png", name: "RAM-502_folha_07.png", meta: "22 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_08.png", name: "RAM-502_folha_08.png", meta: "23 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_09.png", name: "RAM-502_folha_09.png", meta: "22 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_10.png", name: "RAM-502_folha_10.png", meta: "22 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_11.png", name: "RAM-502_folha_11.png", meta: "23 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_12.png", name: "RAM-502_folha_12.png", meta: "22 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-502_folha_13.png", name: "RAM-502_folha_13.png", meta: "23 KB · PNG" },
    ],
    fields: ["Quem é o criador?"],
hints: [
      "O rodapé fala o que mandaram. O papel fala o que viu.",
      "Há uma cor que some no branco. Ela é miúda, organizada e anota a hora de tudo.",
      "Nenhuma dessas mãos criou nada sozinha. Ponha todo mundo na fila da hora certa e chame cada um só pelo começo.",
    ],
  },
  {
    id: "RAM-503", sector: 5, tier: 4, title: "Nenhum Monstro, Muitas Máquinas",
    brief:
      "Achei várias máquinas de escrever nesse primeiro andar de tijolo preto. Vou ir gravando tudo, tá bom?! Desculpa não estar muito comunicativa esses dias. Não tem muito o que falar e também não to me sentindo a pessoa mais comunicativa nesse momento. Você me entende, não é? Ah...que saudade da minha mãe.",
artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-503_folha_01.png", name: "RAM-503_folha_01.png", meta: "339 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_02.png", name: "RAM-503_folha_02.png", meta: "330 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_03.png", name: "RAM-503_folha_03.png", meta: "341 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_04.png", name: "RAM-503_folha_04.png", meta: "340 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_05.png", name: "RAM-503_folha_05.png", meta: "338 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_06.png", name: "RAM-503_folha_06.png", meta: "339 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_07.png", name: "RAM-503_folha_07.png", meta: "340 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_08.png", name: "RAM-503_folha_08.png", meta: "339 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_09.png", name: "RAM-503_folha_09.png", meta: "342 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_10.png", name: "RAM-503_folha_10.png", meta: "345 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_11.png", name: "RAM-503_folha_11.png", meta: "343 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_12.png", name: "RAM-503_folha_12.png", meta: "334 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_13.png", name: "RAM-503_folha_13.png", meta: "345 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_folha_14.png", name: "RAM-503_folha_14.png", meta: "347 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_fita_maquina_A.png", name: "RAM-503_fita_maquina_A.png", meta: "29 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_fita_maquina_B.png", name: "RAM-503_fita_maquina_B.png", meta: "24 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_fita_maquina_C.png", name: "RAM-503_fita_maquina_C.png", meta: "24 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_fita_maquina_D.png", name: "RAM-503_fita_maquina_D.png", meta: "34 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_fita_maquina_E.png", name: "RAM-503_fita_maquina_E.png", meta: "41 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_fita_maquina_F.png", name: "RAM-503_fita_maquina_F.png", meta: "23 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_teste_maquina_A.png", name: "RAM-503_teste_maquina_A.png", meta: "198 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_teste_maquina_B.png", name: "RAM-503_teste_maquina_B.png", meta: "200 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_teste_maquina_C.png", name: "RAM-503_teste_maquina_C.png", meta: "199 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_teste_maquina_D.png", name: "RAM-503_teste_maquina_D.png", meta: "198 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_teste_maquina_E.png", name: "RAM-503_teste_maquina_E.png", meta: "199 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-503_teste_maquina_F.png", name: "RAM-503_teste_maquina_F.png", meta: "197 KB · PNG" },
    ],
    fields: ["Quem foi o segundo a vir para o labirinto?"],
hints: [
      "Máquina não tem sotaque, mas tem mania.",
      "Papel de baixo sente o peso do papel de cima.",
      "Cortaram o nome da folha. Esqueceram que a máquina também estava escrevendo em outro lugar.",
    ],
  },
  {
    id: "RAM-504", sector: 5, tier: 4, title: "Eu sei ler hieróglifos",
    brief:
      "Texto estranho. Analisar depois.",
artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-504_placa_1.png", name: "RAM-504_placa_1.png", meta: "615 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-504_placa_2.png", name: "RAM-504_placa_2.png", meta: "398 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-504_placa_3.png", name: "RAM-504_placa_3.png", meta: "296 KB · PNG" },
    ],
    fields: ["Qual foi o grito da criatura primordial?"],
hints: [
      "Alguém traduziu tudo e depois derrubou a caixa.",
      "Quem está vivo olha para o começo da frase. E nem todo desenho fala: alguns são só etiqueta.",
      "Quatro gritaram. Só uma chegou antes das outras.",
    ],
  },
  {
    id: "RAM-505", sector: 5, tier: 4, title: "Alguém cancela o CNPJ da PGPM.",
    brief:
      "Aqui tem várias menções sobre essa tal de PGPM. Eu nunca ouvi falar dela. Talvez seja uma empresa a parte da T.U.R. porque tudo que eu encontro aqui envolve Fase Eletrônica (FE) ou coisas parecidas. Talvez eles estejam fazendo tipo um transformador ou alguma forma de energia que seja melhor do que tem atualmente. O problema de painel solar pros refúgios seria a sombra que causaria lá em baixo. Eles tiveram que cancelar depois da manifestação que teve no prédio. Descanse em paz Azev. Lutou muito. Ainda acho que fazer uma usina nuclear nos refúgios seriam o melhor mas confiar na T.U.R pra isso é algo que eu não boto minha mão nem no gelo. Quem dirá no fogo.",
artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_01.jpg", name: "RAM-505_cartao_01.jpg", meta: "87 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_02.jpg", name: "RAM-505_cartao_02.jpg", meta: "98 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_03.jpg", name: "RAM-505_cartao_03.jpg", meta: "93 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_04.jpg", name: "RAM-505_cartao_04.jpg", meta: "95 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_05.jpg", name: "RAM-505_cartao_05.jpg", meta: "94 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_06.jpg", name: "RAM-505_cartao_06.jpg", meta: "95 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_07.jpg", name: "RAM-505_cartao_07.jpg", meta: "94 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_08.jpg", name: "RAM-505_cartao_08.jpg", meta: "94 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_09.jpg", name: "RAM-505_cartao_09.jpg", meta: "87 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_10.jpg", name: "RAM-505_cartao_10.jpg", meta: "95 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_11.jpg", name: "RAM-505_cartao_11.jpg", meta: "90 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_12.jpg", name: "RAM-505_cartao_12.jpg", meta: "94 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_13.jpg", name: "RAM-505_cartao_13.jpg", meta: "95 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_14.jpg", name: "RAM-505_cartao_14.jpg", meta: "99 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_15.jpg", name: "RAM-505_cartao_15.jpg", meta: "94 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_16.jpg", name: "RAM-505_cartao_16.jpg", meta: "94 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-505_cartao_17.jpg", name: "RAM-505_cartao_17.jpg", meta: "94 KB · JPG" },
    ],
    fields: ["Qual o nome do Décimo Segundo Projeto da PGPM?"],
hints: [
      "Antes de tela, as máquinas comiam papelão. Um canto mordido diz qual lado é o de cima.",
      "Quando dois cartões brigam pelo mesmo lugar, o mais novo ganha.",
      "Conte por aniversário. Mas quem troca de nome não nasce de novo.",
    ],
  },
  {
    id: "RAM-506", sector: 5, tier: 4, title: "Folha de Pagamento",
    brief:
      "Um monte de folhas de pagamentos rasuradas. Parece que a T.U.R. demitiu exatamente 1 dia antes de fazer o pagamento. Ou melhor, fez o funcionário ser demitido por \"Justa Causa\" 1 dia antes do pagamento. Eu pensei em ser bióloga lá antes mas Agaleon me livre. Ainda bem que fiz um curso de farmácia então consegui um emprego tranquilo num laboratório. Não que importe muito a esse ponto né kkkkkkkk. Ai tomara que minha mãe receba meu seguro de vida. Ela finalmente vai ter a rinoplastia que ela tanto quer. Vai ajudar na padaria dela. Talvez ela consiga contratar mais alguém pra não ter que fazer tudo sozinha agora que eu não vou poder ajudar mais ela. E a pessoa vai realmente saber o que tá fazendo. A padaria dela pode até crescer. Vai ser uma coisa pra ela.",
artifacts: [
      { k: "file", src: "/arquivos/s5/RAM-506_cadastro_funcionarios.txt", name: "RAM-506_cadastro_funcionarios.txt", meta: "5 KB · TXT" },
      { k: "file", src: "/arquivos/s5/RAM-506_aviso_15_02_5912.pdf", name: "RAM-506_aviso_15_02_5912.pdf", meta: "2 KB · PDF" },
      { k: "file", src: "/arquivos/s5/RAM-506_folha_pagamento_fev_5912.pdf", name: "RAM-506_folha_pagamento_fev_5912.pdf", meta: "6 KB · PDF" },
    ],
    fields: ["Quem foi o funcionário demitido no dia 15/02/5912?"],
hints: [
      "Apagaram o nome. Não apagaram o lugar dele.",
      "Cada letra ocupa o seu tanto. Um nome tem tamanho mesmo quando não tem tinta.",
      "Vista os funcionários na mesma roupa e veja quem cabe no buraco. A carta tem um buraco menor.",
    ],
  },
  {
    id: "RAM-507", sector: 5, tier: 4, title: "Fala Português Vazio Filho da Puta",
    brief:
      "Eu sabia que ia encarar linguagens antigas na expedição mas lidar com garrancho é demais né. Po sociedade antiga não tinha um caderninho de caligrafia nas antiguidades?",
artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-507_garrancho.png", name: "RAM-507_garrancho.png", meta: "2,8 MB · PNG" },
    ],
    fields: ["O que está escrito?"],
hints: [
      "Quem escreveu estava do outro lado do vidro, e o papel era caro: escreveu duas vezes na mesma folha.",
      "O escriba tinha pressa. Um risquinho vale um pedaço de palavra.",
      "Todo epitáfio termina num nome. Este não termina: ele começa, treze vezes.",
    ],
  },
  {
    id: "RAM-508", sector: 5, tier: 4, title: "Quem é Darci?",
    brief:
      "Eu consegui ler o garrancho e... Quem é Darci? Tá em uma pedra bem antiga. Da pra saber que é antiga pela datação por Carbono 14. Pelo menos é o que dá pra eu testar estando aqui dentro. Se eu tivesse urânio ou chumbo eu conseguiria algo mais preciso. Caralho... EU SOU INTELIGENTE NÉ? Meu deus Goatbela Narciso. Seu sobrenome tem razão mesmo tem que ser Narcisista com esse cérebro enorme seu. OKAY UM CAMINHO! Se é uma pedra antiga, tem dois caminhos: Ou ela veio de fora, o que quer dizer que tem uma entrada aqui em algum lugar (O que é meio óbvio se eu entrei aqui duuuur) mas também pode dizer que esse lugar é bem antigo. De duas uma, ou eu posso aproveitar a entrada de alguém ou algo aqui para sair ou eu posso estudar as paredes e buscar por quais tem o maior decaimento. Se eu consegui ver de onde o labirinto começou, o começo de uns pode ser o fim de outros né? HIHIHI falei que não ia buscar saída mas não é como se eu fosse apodrecer aqui de qualquer jeito. Sou filha da minha mãe e a gente não desiste fácil!!!",
artifacts: [
      { k: "text", label: "teste_c14.txt", v: "TESTE C14 - amostra: lasca da base do marco\nresultado: FORA DA FAIXA (> 50 000 anos)\nobs: carbono residual abaixo do limite de deteccao" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_1.jpg", name: "RAM-508_lasca_1.jpg", meta: "54 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_2.jpg", name: "RAM-508_lasca_2.jpg", meta: "62 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_3.jpg", name: "RAM-508_lasca_3.jpg", meta: "48 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_4.jpg", name: "RAM-508_lasca_4.jpg", meta: "54 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_5.jpg", name: "RAM-508_lasca_5.jpg", meta: "50 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_6.jpg", name: "RAM-508_lasca_6.jpg", meta: "46 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_7.jpg", name: "RAM-508_lasca_7.jpg", meta: "52 KB · JPG" },
      { k: "image", src: "/arquivos/s5/RAM-508_lasca_8.jpg", name: "RAM-508_lasca_8.jpg", meta: "47 KB · JPG" },
    ],
    fields: ["De quantos anos é essa pedra?"],
hints: [
      "Pedra quebrada lembra do encaixe, mas nem todo pedaço caiu de pé.",
      "São riscos à beira de uma quina, como numa ilha verde. Mas quem riscou não aprendeu lá.",
      "Você já sabe de quem é a pedra. Toda lápide começa por aí.",
    ],
  },
  {
    id: "RAM-509", sector: 5, tier: 4, title: "Bip Bop",
    brief:
      "Meu comunicador começou a sair um som estranho do nada. Tentei falar Alô mas ninguém respondeu (Falta de educação ligar pros outros e não falar nada. O Vazio virou telemarketing agora. Pera.... Será que o cara de zumbi trabalha no Call Center? AGORA FAZ SENTIDO PORQUE ELE É AMARGURADO. Eu também seria daquele jeito se tivesse que fazer telemarketing). A voz não fazia sentido mas eu entendi por intuição que queria me levar a algum lugar. Vou aproveitar um dos 100 livros vazios que eu peguei na biblioteca e tentar decifrar esse áudio. FAZ O MESMO!",
artifacts: [
      { k: "file", src: "/arquivos/s5/RAM-509_comunicador.wav", name: "RAM-509_comunicador.wav", meta: "7,7 MB · WAV" },
    ],
    fields: ["Para onde esse áudio me levou?"],
hints: [
      "Tem mais gente nessa ligação do que você tem ouvidos.",
      "Um anda de lado, um anda para o fundo e o terceiro sobe escada.",
      "Não importa até onde ele subiu. Importa onde ele parou, e o chão já conta como um.",
    ],
  },
  {
    id: "RAM-510", sector: 5, tier: 4, title: "Flores!",
    brief:
      "ME LEVOU A UM ANDAR LINDO CHEIO DE FLORES! Nem sabia que podia ter tantos andares assim nesse labirinto. Será que eu to na torre labiríntica de Istarossa? Independente do que for, QUE BOM QUE É NÃO VER PEDRA AMÉM AGALEON. Acho que vou até fazer um acampamentinho aqui. Eu posso fazer uma enxadinha com o que tem na minha mochila e fazer uma colheita hihihi AI QUE DIA BOM. Cansei de comer só cenoura dourada. Eu sei que provavelmente essa sala tem seus próprios enigmas já que sempre tem uma sequência de flores no chão MAS EU NÃO ME IMPORTO COM ISSO AGORA QUE BOM É TOCAR EM GRAMA DENOVO\n\nQuais as flores?",
artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-510_andar11_chao.png", name: "RAM-510_andar11_chao.png", meta: "1,2 MB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_01.png", name: "RAM-510_ficha_01.png", meta: "205 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_02.png", name: "RAM-510_ficha_02.png", meta: "223 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_03.png", name: "RAM-510_ficha_03.png", meta: "209 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_04.png", name: "RAM-510_ficha_04.png", meta: "205 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_05.png", name: "RAM-510_ficha_05.png", meta: "216 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_06.png", name: "RAM-510_ficha_06.png", meta: "213 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_07.png", name: "RAM-510_ficha_07.png", meta: "201 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_08.png", name: "RAM-510_ficha_08.png", meta: "210 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_09.png", name: "RAM-510_ficha_09.png", meta: "209 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-510_ficha_10.png", name: "RAM-510_ficha_10.png", meta: "206 KB · PNG" },
    ],
    fields: ["Flor 1 · nome científico", "Flor 2 · nome científico", "Flor 3 · nome científico", "Flor 4 · nome científico"],
hints: [
      "Os desenhos de cima são flores abertas, vistas de frente. Repare em quantas pétalas cada uma tem, se há poucos ou muitos pontinhos no meio e se alguma pétala é diferente das outras.",
      "A contagem diz de que família a flor é, mas mais de uma ficha serve para a mesma família. Para desempatar, compare a marca embaixo de cada desenho com a descrição das fichas: ela mostra um detalhe da planta.",
      "Os nomes das fichas são antigos, e os botânicos já trocaram quase todos. Pesquise cada um e responda com o nome científico usado hoje, na ordem do chão. A quarta é um cruzamento de estufa: a ficha só diz de quem ela descende.",
    ],
  },
  {
    id: "RAM-511", sector: 5, tier: 4, title: "Tem que fechar os olhos pra ler esse",
    brief:
      "Finalmente alguma coisa que eu entendo! Achei um livro largado no chão no canto perto da minha barraca. Tava com uns traços que no começo eu estranhei, mas ai lembrei o que era! Não acho que ensinam isso na escola mas ser amiga de cegos de deu um bom caminho! Valeu Fabiby!!!",
    artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-511_livro_tatil.png", name: "RAM-511_livro_tatil.png", meta: "608 KB · PNG" },
    ],
    fields: ["O que está escrito?"],
    hints: [
      "A página não está em branco: a tinta é quase da cor do papel. Puxe a luz até as sombras aparecerem.",
      "São as celinhas de seis que todo mundo conhece, só que você está do lado de trás da folha. E o que elas dizem não são letras: são quantidades.",
      "Cada quantidade carrega o peso do próprio pacote. Tire o que vem depois do cinco e conte o alfabeto.",
      "Cesar ao contrário.",
    ],
  },
  {
    id: "RAM-512", sector: 5, tier: 5, title: "Caixa de Música me da medo",
    brief:
      "Achei uma caixinha de música fora do meu acampamento. Eu toquei um pouco dela e tocou aquelas músicas de ninar. No sentido comum, ótimo fofo lindo fofucho ótimo presente. No contexto atual, MAS NEM FUDENDO QUE EU BOTO ISSO PRA TOCAR DENOVO. Eu vou colocar pra tocar e gravar no comunicador enquanto fico a 5 metros de distância porque se isso invocar o demônio eu quero já estar longe pra correr o mais rápido possível.",
artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-512_caixa_cilindro.jpg", name: "RAM-512_caixa_cilindro.jpg", meta: "531 KB · JPG" },
      { k: "audio", src: "/arquivos/s5/RAM-512_caixa_gravada.ogg", name: "RAM-512_caixa_gravada.ogg", meta: "198 KB · OGG" },
    ],
    fields: ["Qual a música?"],
hints: [
      "O rolo sabe duas canções. A caixa só teve coragem de cantar uma.",
      "Espinho que não encontra dente está esperando a vez dele.",
      "Dois russos deram o mesmo nome e o mesmo número ao mesmo devaneio. Só um deles está na gravação: compare o começo.",
    ],
  },
  {
    id: "RAM-513", sector: 5, tier: 5, title: "Sem sinal",
    brief: "...",
    artifacts: [
      { k: "video", src: "/arquivos/s5/RAM-513_camera.mp4", name: "RAM-513_camera.mp4", meta: "2,4 MB · MP4" },
      { k: "image", src: "/arquivos/s5/RAM-513_planta.png", name: "RAM-513_planta.png", meta: "814 KB · PNG" },
    ],
    fields: ["Onde ela foi vista na visão do Carlito?"],
    hints: [
      "A planta do andar não diz onde ele começou. Ele também não.",
      "Esqueça a distância. Anote só para que lado ele vira, na ordem.",
      "Só existe um caminho na planta com essas mesmas curvas. Ela está na porta bem à frente dele quando o sinal cai.",
    ],
  },
  {
    id: "RAM-514", sector: 5, tier: 5, title: "Nove...Interlocutor?",
    brief: "Hmmm olá? Eu não entendi muito bem o que eu to fazendo aqui. Eu achei a sua câmera no chão, Orib- Oribela?? Você tava aqui? Por que você tava num labirinto? Se você tiver uma conexão com essa câmera, olá! Meu nome é Desi. Eu cai aqui e não sei muito onde eu tô mas eu gostaria de sair daqui e te achar se possível. Me manda alguma mensagem se conseguir comunicação.",
    artifacts: [],
    fields: ["Qual o status de Nove Interlocutor"],
    hints: [
      "Não tem nada escondido aqui. Leia a mensagem com calma.",
      "Interlocutor é quem está falando com você. Este é novo.",
      "A câmera era de uma pessoa, mas quem fala é outra. Ela se apresenta.",
    ],
  },
  {
    id: "RAM-515", sector: 5, tier: 5, title: "É o Kali falando?",
    brief: "Eu achei um vídeo que ela gravou de um quadro de alta assim. O que deveria ser isso? Esses pontos. Me parece como o Kali fala.",
    artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-515_quadro.png", name: "RAM-515_quadro.png", meta: "930 KB · PNG", baixavel: false },
      { k: "file", src: "/arquivos/s5/RAM-515_mochila.zip", name: "RAM-515_mochila.zip", meta: "10,7 MB · ZIP" },
    ],
    fields: ["Qual o nome do Reino onde ficava o Refúgio Vespa?"],
    hints: [],
  },
  {
    id: "RAM-516", sector: 5, tier: 5, title: "Um fliperama",
    brief: "Tem vários jogos em fliperama aqui. Deu certa nostalgia ver alguns aqui. Meu irmão adorava esses jogos. Às vezes ele não tinha dinheiro para pagar alguns jogos e ele mendigava algumas moedas pras pessoas do bar da frente. Somando de pouco em pouco a gente sempre conseguia jogar um joguinho a mais. Me pergunto como ele tá agora. Mesmo que... tudo tenha acontecido. Aquilo são... manchas de sangue? Eu preciso ver.",
    artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-516_fliperama.png", name: "RAM-516_fliperama.png", meta: "693 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-516_tabela_da_casa.png", name: "RAM-516_tabela_da_casa.png", meta: "1,3 MB · PNG" },
    ],
    fields: ["Quantos reais faltou naquele dia?"],
    hints: [],
  },
  {
    id: "RAM-517", sector: 5, tier: 5, title: "Rose?",
    semRecompensa: true,
    brief: "",
    artifacts: [
      { k: "audio", src: "/arquivos/s5/RAM-517_Rose.wav", name: "RAM-517_Rose.wav", meta: "3,6 MB · WAV" },
    ],
    fields: ["Qual o código de 6 dígitos?"],
    hints: [],
  },
  {
    id: "RAM-518", sector: 5, tier: 5, title: "Devaneios",
    semRecompensa: true,
    brief: "Eu nem dormi e acordei em outra sala. Uma... piscina? Eu não entendo muito bem o que era para ser. Eu tinha achado o que parecia ser a Oribela, mas assim que cheguei perto eu acordei aqui. Talvez eu estivesse perto da saída e me colocaram para longe? Não é a primeira vez que sou teleportade para lugares estranhos. Espero que o Kali e Mnemosyne não tenham ido ao [CRIPTOGRAFADO] ainda. Preciso ir ao centro de tudo isso.",
    artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-518_entradas.png", name: "RAM-518_entradas.png", meta: "1,2 MB · PNG" },
    ],
    fields: ["Onde isso se localiza?"],
    hints: [],
  },
  {
    id: "RAM-519", sector: 5, tier: 5, title: "Regressão",
    semRecompensa: true,
    brief: "Eu.... acho que eu vi Desi....? Como isso é possível..? Eu pensei que elu...tava morto. Ah caralho... Esse labirinto tá mexendo mesmo com minha cabeça. Ok.... eu preciso estudar mais sobre a PGPM, o projeto FE-009 e o SQ-012. Acho que isso é o que eu preciso saber pra avançar no RAM. LAI, eu preciso que você rode um diagnóstico da seguinte mudança. As mudanças sobre o escalonamento do Fator Z em:",
    artifacts: [
      { k: "text", label: "diagnostico.txt", v: "fator Z      antes    depois\n\nPGPM          1,00      1,00\nFE-009        1,00      1,50\nSQ-012        1,00     −2,00" },
      { k: "image", src: "/arquivos/s5/RAM-519_PGPM.png", name: "RAM-519_PGPM.png", meta: "20 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-519_FE-009.png", name: "RAM-519_FE-009.png", meta: "39 KB · PNG" },
      { k: "image", src: "/arquivos/s5/RAM-519_SQ-012.png", name: "RAM-519_SQ-012.png", meta: "27 KB · PNG" },
    ],
    fields: ["Qual foi a ordem que o Kali passou?"],
    hints: [
      "As três folhas têm o mesmo desenho por baixo do chiado. Só o tamanho mudou, e a tabela diz quanto.",
      "Desfaça a mudança de cada uma até as três voltarem ao mesmo tamanho. Número negativo não encolhe: ele vira ao contrário, como no espelho.",
      "Sobreposição. Ponha as três uma em cima da outra num editor de imagem, no modo Multiplicar, e olhe de longe.",
    ],
  },
  {
    id: "RAM-520", sector: 5, tier: 5, title: "Os sacrificantes",
    brief: "Vocês passaram por muitas coisas. Se perderam, se encontraram. Foi difícil, não foi? Eu imagino o peso que foi passar por tudo isso. Vamos fazer uma leve brincadeira, ok? Eu quero que vocês joguem um jogo de dedução social, ok? Algo similar a um mistério do assassino. Um de vocês, com exceção de Darci Hirchien e Thalia Carballo, é um lindo sacrificante que está preso aqui. Um de vocês sacrificou alguém, e merece estar aqui. E eu sei que vocês são inteligentes o suficiente para descobrir quem foi. Mas eu quero que vocês me falem, me fale o nome de quem essa pessoa matou?",
    artifacts: [
      { k: "image", src: "/arquivos/s5/RAM-520_depoimentos.png", name: "RAM-520_depoimentos.png", meta: "3,1 MB · PNG" },
    ],
    fields: ["Me fale o nome de quem essa pessoa matou?"],
    hints: [
      "Compare onde cada um diz que estava e com quem.",
      "Quando dois depoimentos não cabem juntos, um dos dois é mentira. Ache quem briga com mais de uma pessoa.",
      "Quem matou não quis falar o nome, mas escreveu mesmo assim. Uma letra por frase.",
    ],
  },
  {
    id: "RAM-521", sector: 5, tier: 5, title: "CRIPTOGRAFADO",
    semRecompensa: true,
    brief: "",
    artifacts: [],
    fields: ["Senha"],
    hints: [],
  },
  {
    id: "RAM-522", sector: 5, tier: 5, title: "CRIPTOGRAFADO",
    semRecompensa: true,
    brief: "",
    artifacts: [],
    fields: ["Senha"],
    hints: [],
  },
  {
    id: "RAM-523", sector: 5, tier: 5, title: "CRIPTOGRAFADO",
    semRecompensa: true,
    brief: "",
    artifacts: [],
    fields: ["Senha"],
    hints: [],
  },
  {
    id: "RAM-524", sector: 5, tier: 5, title: "CRIPTOGRAFADO",
    semRecompensa: true,
    brief: "",
    artifacts: [],
    fields: ["Senha"],
    hints: [],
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
      "Use as respostas dos pacotes 001, 009, 015, 022, 511 e 031; a ordem é a do índice.",
    ],
  },
];
export const PUZZLE_BY_ID = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));
export const sectorOf = (p) => SECTORS.find((s) => s.n === p.sector);
export const puzzlesOfSector = (n) => PUZZLES.filter((p) => p.sector === n);
