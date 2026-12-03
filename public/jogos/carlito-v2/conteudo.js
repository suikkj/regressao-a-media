/*
 * Conteúdo do jogo. Mapas em strings para facilitar revisão e edição.
 *
 * # parede de reboco     B estante de madeira
 * M parede metálica      A armário de arquivo
 * T azulejo              W madeira
 * . piso livre
 *
 * Os pontos são cells (x,y); o motor desenha no centro da célula.
 */

export const CFG = {
  largura: 640,
  altura: 360,
  fov: Math.PI / 3,
  velocidade: 1.22,
  corrida: 2.08,
  giro: 1.7,
  save: "ram.carlito.v2",
  raioInteracao: 1.85,
};

export const LIVROS = [
  {
    id: "livro-almeida",
    titulo: "O Jardim de Cinzas",
    autor: "Almeida",
    ano: 1987,
    carimbo: "4",
    cor: "#6c3a2c",
  },
  {
    id: "livro-bastos",
    titulo: "A Casa Que Escuta",
    autor: "Bastos",
    ano: 1992,
    carimbo: "1",
    cor: "#294b4b",
  },
  {
    id: "livro-coutinho",
    titulo: "Cartas de um Cão Morto",
    autor: "Coutinho",
    ano: 1974,
    carimbo: "6",
    cor: "#563b5b",
  },
  {
    id: "livro-dias",
    titulo: "O Último Trem",
    autor: "Dias",
    ano: 2001,
    carimbo: "3",
    cor: "#665524",
  },
  {
    id: "livro-esteves",
    titulo: "Manual do Vazio",
    autor: "Esteves",
    ano: 1968,
    carimbo: "2",
    cor: "#384a2b",
  },
  {
    id: "livro-ferreira",
    titulo: "A Noite dos Espelhos",
    autor: "Ferreira",
    ano: 1995,
    carimbo: "5",
    cor: "#572b32",
  },
];

export const ORDEM_LIVROS = [...LIVROS]
  .sort((a, b) => a.autor.localeCompare(b.autor, "pt-BR"))
  .map((l) => l.id);

export const NOTAS = {
  "boas-vindas": {
    titulo: "Folha solta no balcão",
    corpo:
      "Se você está lendo isto, então o Arquivo aceitou você.\n\nNão use as portas do fundo antes de saber o nome de quem mora atrás delas. A Livraria é a única sala que ainda responde.\n\n— A."
  },
  "catalogo": {
    titulo: "Ficha de catalogação",
    corpo:
      "Os livros não são livros. São pessoas que o Arquivo tentou guardar.\n\nA estante obedece ao sobrenome do autor. O carimbo é a data em que a pessoa deixou de existir.\n\nSe a ordem estiver errada, o cofre não abre. Se estiver certa, ele abre para a chave."
  },
  "manutencao": {
    titulo: "Ordem de serviço",
    corpo:
      "A luz da Livraria foi cortada de propósito. O zelador disse que a sala ficava quente demais quando todos os volumes estavam juntos.\n\nEle também pediu para não consertar o corredor leste. O corredor leste não existe."
  },
  "arquivo-assinatura": {
    titulo: "Ficha sem assinatura",
    corpo:
      "Toda ficha tem um autor. Toda autoridade tem uma ficha.\n\nA ficha de Carlito não está assinada. No lugar do nome, alguém carimbou quatro números: 5, 1, 2, 0.\n\nQuando encontrar a porta de serviço, não olhe para trás. Ele aprendeu a esperar do lado de fora das salas.\n\nSe ouvir batidas, não responda."
  },
  "arquivo-fita": {
    titulo: "Fita da máquina de escrever",
    corpo:
      "A fita está gasta, mas ainda dá para ler a sequência que alguém digitou antes de morrer:\n\n5120\n\nAo lado, uma anotação a lápis: \"não é uma data. é uma assinatura\"."
  },
  "enfermaria-1": {
    titulo: "Prontuário 19",
    corpo:
      "Paciente: [ilegível]\nAdmissão: 19 de novembro.\nAla: 74.\n\nO corpo não apresentava ferimentos. O paciente repetia que já tinha morrido uma vez e que o Arquivo não deixou."
  },
  "enfermaria-2": {
    titulo: "Ficha de ala",
    corpo:
      "ALA 74 — isolamento.\n\nNenhum paciente desta ala aparece nos registros do andar térreo. O armário de prontuários só aceita a data completa: admissão e ala, sem espaço.\n\nSe a fechadura recusar, tente lembrar que o Arquivo adora juntar duas coisas que não deveriam estar juntas."
  },
  "enfermaria-3": {
    titulo: "Anotação da enfermeira",
    corpo:
      "O homem do chapéu passou por aqui às 03:17. Não abriu nenhuma porta. Ficou parado no corredor até eu parar de respirar.\n\nEle não entra nas salas. Mas aprendeu a esperar.\n\nDeixei a data de admissão na ficha 19 e a ala na ficha 74. Se você chegou até aqui, já sabe o que fazer com isso."
  },
  "enfermaria-4": {
    titulo: "Espelho rachado",
    corpo:
      "Seu reflexo demora meio segundo a mais para piscar.\n\nAtrás de você, a maca está vazia. Na maca, alguém escreveu com o dedo na poeira:\n\n\"NÃO DEIXE ELE OUVIR VOCÊ CORRER\"."
  },
  "capela-1": {
    titulo: "Primeira vela",
    corpo:
      "Antes de morrer, o padre numerou as velas na ordem da confissão.\n\nA primeira é a que fica à esquerda do altar. Ao lado dela, no chão: 3.\n\n\"O primeiro pecado é sempre o mais fácil de contar.\""
  },
  "capela-2": {
    titulo: "Segunda vela",
    corpo:
      "A vela do centro está apagada. O número no castiçal é 4.\n\n\"O segundo pecado é o que você conta para si mesmo.\""
  },
  "capela-3": {
    titulo: "Terceira vela",
    corpo:
      "A vela da direita queimou até a base. O número é 7.\n\n\"O terceiro pecado é o que o Arquivo escreve no seu lugar.\""
  },
  "capela-4": {
    titulo: "Sino da capela",
    corpo:
      "O sino toca uma vez por noite, mesmo sem ninguém puxar a corda.\n\nNo badalo, alguém amarrou um fio de cabelo. O fio tem a cor do cabelo de Carlito."
  },
  "caldeira-1": {
    titulo: "Mostrador vermelho",
    corpo:
      "PRESSÃO MÁXIMA: 2.\n\nO ponteiro está abaixo do vermelho, mas o cano continua quente. A caldeira não obedece ao mostrador. Obedece à ordem."
  },
  "caldeira-2": {
    titulo: "Mostrador azul",
    corpo:
      "PRESSÃO MÍNIMA: 1.\n\nA válvula azul está aberta. O vapor sai pelo lado errado, como se o prédio estivesse respirando."
  },
  "caldeira-3": {
    titulo: "Linha de alimentação",
    corpo:
      "LINHA 8.\n\nO painel de válvulas exige três leituras: máxima, mínima e linha. Sem espaço, sem vírgula.\n\nO prédio precisa comer. A caldeira é a boca."
  },
  "quarto-1": {
    titulo: "Caixa de fitas",
    corpo:
      "A caixa tem seis encaixes. O primeiro está marcado com um carimbo: 416325.\n\nÉ a mesma sequência que abriu o cofre da Livraria. O quarto não quer que você esqueça."
  },
  "quarto-2": {
    titulo: "Fotografia",
    corpo:
      "Carlito, criança, na frente do Arquivo. Ao lado, um homem de chapéu que não tem rosto.\n\nNo verso: \"Ele sempre esteve aqui. Você só não tinha idade para ver.\""
  },
  "quarto-3": {
    titulo: "Última fita",
    corpo:
      "A fita está rebobinada até o fim. O último trecho é a sua própria voz dizendo:\n\n\"Se eu sair daqui, não deixe o Arquivo lembrar de mim.\"\n\nO gravador está ligado. Ele está ouvindo."
  },
};

export const MAPAS = {
  atrio: {
    nome: "Átrio",
    subtitulo: "Arquivo Central · piso térreo",
    seguro: false,
    piso: "pedra",
    spawn: { x: 9.5, y: 8.5, dir: -Math.PI / 2 },
    mapa: [
      "###################",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "#.................#",
      "###################",
    ],
    pontos: [
      { tipo: "porta", x: 6, y: 2, destino: "livraria", spawn: { x: 7, y: 8 }, nome: "Livraria", requerCapitulo: 1 },
      { tipo: "porta", x: 9, y: 2, destino: "enfermaria", spawn: { x: 7, y: 8 }, nome: "Enfermaria", requerCapitulo: 2 },
      { tipo: "porta", x: 12, y: 2, destino: "arquivo", spawn: { x: 6, y: 7 }, nome: "Arquivo Morto", requerCapitulo: 3 },
      { tipo: "porta", x: 6, y: 10, destino: "capela", spawn: { x: 6, y: 8 }, nome: "Capela", requerCapitulo: 4 },
      { tipo: "porta", x: 9, y: 10, destino: "caldeira", spawn: { x: 6, y: 8 }, nome: "Caldeira", requerCapitulo: 5 },
      { tipo: "porta", x: 12, y: 10, destino: "quarto", spawn: { x: 5, y: 6 }, nome: "Quarto de Carlito", requerCapitulo: 6 },
      { tipo: "portaTrancada", x: 17, y: 6, nome: "Porta de Serviço" },
      { tipo: "item", x: 2, y: 10, item: "livro-almeida" },
      { tipo: "item", x: 16, y: 2, item: "livro-bastos" },
      { tipo: "nota", x: 16, y: 10, nota: "boas-vindas" },
      { tipo: "decor", x: 5, y: 6, nome: "Mesa de mapas", desc: "Um mapa do prédio. As salas mudam de lugar quando você não está olhando." },
      { tipo: "decor", x: 2, y: 6, nome: "Relógio parado", desc: "Marcando 03:17. O ponteiro dos segundos tenta andar e volta." },
    ],
  },

  livraria: {
    nome: "Livraria",
    subtitulo: "Sala 01 · catalogação de pessoas",
    seguro: true,
    piso: "madeira",
    spawn: { x: 7.5, y: 8.5, dir: -Math.PI / 2 },
    mapa: [
      "###############",
      "#....BBBBB....#",
      "#.BBBBBBBBBBB.#",
      "#.............#",
      "#.............#",
      "#.............#",
      "#.............#",
      "#.............#",
      "#.............#",
      "#.............#",
      "###############",
    ],
    pontos: [
      { tipo: "porta", x: 7, y: 9, destino: "atrio", spawn: { x: 6, y: 3 }, nome: "Voltar ao Átrio" },
      { tipo: "porta", x: 11, y: 9, destino: "manutencao", spawn: { x: 6, y: 6 }, nome: "Escada de serviço" },
      { tipo: "estante", x: 7, y: 3, nome: "Estante de catalogação" },
      { tipo: "cofre", x: 12, y: 8, nome: "Cofre" },
      { tipo: "nota", x: 11, y: 3, nota: "catalogo" },
      { tipo: "decor", x: 3, y: 6, nome: "Mesa de leitura", desc: "Uma cadeira virada para a estante. O assento ainda está morno." },
      { tipo: "decor", x: 3, y: 8, nome: "Marca no chão", desc: "Um retângulo de poeira. Alguma coisa foi arrastada para dentro da estante." },
    ],
  },

  enfermaria: {
    nome: "Enfermaria",
    subtitulo: "Sala 02 · o que o corpo lembra",
    seguro: true,
    piso: "azulejo",
    spawn: { x: 7.5, y: 8.5, dir: -Math.PI / 2 },
    mapa: [
      "###############",
      "#.............#",
      "#.TTT.....TTT.#",
      "#.............#",
      "#..###...###..#",
      "#..#.......#..#",
      "#.............#",
      "#.............#",
      "#.............#",
      "#.............#",
      "###############",
    ],
    pontos: [
      { tipo: "porta", x: 7, y: 9, destino: "atrio", spawn: { x: 9, y: 3 }, nome: "Voltar ao Átrio" },
      { tipo: "fechadura", id: "enfermaria", x: 7, y: 3, nome: "Armário de prontuários", codigo: "1974", dica: "Duas datas nas fichas: a admissão e a ala. O armário quer as duas juntas." },
      { tipo: "nota", x: 2, y: 3, nota: "enfermaria-1" },
      { tipo: "nota", x: 12, y: 3, nota: "enfermaria-2" },
      { tipo: "nota", x: 12, y: 7, nota: "enfermaria-3" },
      { tipo: "nota", x: 2, y: 7, nota: "enfermaria-4" },
      { tipo: "decor", x: 6, y: 5, nome: "Maca vazia", desc: "As correias estão frouxas. Alguém saiu daqui sem ajuda." },
      { tipo: "decor", x: 9, y: 5, nome: "Espelho rachado", desc: "Seu reflexo demora meio segundo a mais para piscar." },
    ],
  },

  manutencao: {
    nome: "Manutenção",
    subtitulo: "Subsolo · sala de máquinas",
    seguro: true,
    piso: "metal",
    spawn: { x: 6.5, y: 6.5, dir: -Math.PI / 2 },
    mapa: [
      "#############",
      "#...........#",
      "#..M.....M..#",
      "#...........#",
      "#....M.M....#",
      "#...........#",
      "#..M.....M..#",
      "#...........#",
      "#############",
    ],
    pontos: [
      { tipo: "porta", x: 6, y: 7, destino: "livraria", spawn: { x: 11, y: 8 }, nome: "Voltar à Livraria" },
      { tipo: "item", x: 10, y: 6, item: "livro-coutinho" },
      { tipo: "item", x: 2, y: 2, item: "livro-dias" },
      { tipo: "nota", x: 10, y: 2, nota: "manutencao" },
      { tipo: "decor", x: 2, y: 6, nome: "Quadro elétrico", desc: "Todos os disjuntores estão desligados. Mesmo assim, há corrente passando pelos fios." },
      { tipo: "decor", x: 6, y: 4, nome: "Válvula", desc: "A válvula está fechada. O cano vibra como se alguém batesse do outro lado." },
    ],
  },

  arquivo: {
    nome: "Arquivo Morto",
    subtitulo: "Sala 03 · fichas sem nome",
    seguro: true,
    piso: "pedra",
    spawn: { x: 6.5, y: 7.5, dir: -Math.PI / 2 },
    mapa: [
      "#############",
      "#...........#",
      "#.AAA...AAA.#",
      "#...........#",
      "#...........#",
      "#.AAA...AAA.#",
      "#...........#",
      "#...........#",
      "#############",
    ],
    pontos: [
      { tipo: "porta", x: 6, y: 7, destino: "atrio", spawn: { x: 12, y: 3 }, nome: "Voltar ao Átrio" },
      { tipo: "fechadura", id: "arquivo", x: 6, y: 2, nome: "Máquina de escrever", codigo: "5120", dica: "A fita ainda tem quatro marcas. Leia a ficha que não foi assinada." },
      { tipo: "item", x: 2, y: 7, item: "livro-esteves" },
      { tipo: "item", x: 10, y: 3, item: "livro-ferreira" },
      { tipo: "nota", x: 6, y: 4, nota: "arquivo-assinatura" },
      { tipo: "nota", x: 2, y: 4, nota: "arquivo-fita" },
      { tipo: "decor", x: 10, y: 6, nome: "Gaveta aberta", desc: "Uma ficha com o nome de Carlito. A data de nascimento está em branco." },
      { tipo: "decor", x: 2, y: 3, nome: "Máquina de escrever", desc: "A fita está gasta. A última frase digitada foi: ELE JÁ ESTÁ AQUI." },
    ],
  },

  capela: {
    nome: "Capela",
    subtitulo: "Sala 04 · o perdão que não chega",
    seguro: true,
    piso: "madeira",
    spawn: { x: 6.5, y: 8.5, dir: -Math.PI / 2 },
    mapa: [
      "#############",
      "#...........#",
      "#..###.###..#",
      "#..#.....#..#",
      "#..#.....#..#",
      "#...........#",
      "#...........#",
      "#...........#",
      "#...........#",
      "#...........#",
      "#############",
    ],
    pontos: [
      { tipo: "porta", x: 6, y: 9, destino: "atrio", spawn: { x: 6, y: 9 }, nome: "Voltar ao Átrio" },
      { tipo: "fechadura", id: "capela", x: 6, y: 2, nome: "Altar das três velas", codigo: "347", dica: "Três velas. Três números. A ordem é a da confissão." },
      { tipo: "nota", x: 2, y: 2, nota: "capela-1" },
      { tipo: "nota", x: 10, y: 2, nota: "capela-2" },
      { tipo: "nota", x: 10, y: 8, nota: "capela-3" },
      { tipo: "nota", x: 2, y: 8, nota: "capela-4" },
      { tipo: "decor", x: 3, y: 6, nome: "Candelabro", desc: "A cera escorreu para cima. As chamas apontam para o teto, não para o altar." },
      { tipo: "decor", x: 9, y: 6, nome: "Sino", desc: "O badalo está amarrado com cabelo. O sino ainda toca uma vez por noite." },
    ],
  },

  caldeira: {
    nome: "Caldeira",
    subtitulo: "Sala 05 · o prédio precisa comer",
    seguro: true,
    piso: "metal",
    spawn: { x: 6.5, y: 8.5, dir: -Math.PI / 2 },
    mapa: [
      "#############",
      "#..M.....M..#",
      "#...........#",
      "#..M.....M..#",
      "#...........#",
      "#...........#",
      "#..M.....M..#",
      "#...........#",
      "#...........#",
      "#...........#",
      "#############",
    ],
    pontos: [
      { tipo: "porta", x: 6, y: 9, destino: "atrio", spawn: { x: 9, y: 9 }, nome: "Voltar ao Átrio" },
      { tipo: "fechadura", id: "caldeira", x: 6, y: 2, nome: "Painel de válvulas", codigo: "218", dica: "Pressão máxima, pressão mínima, pressão da linha. As três leituras estão nas paredes." },
      { tipo: "nota", x: 2, y: 2, nota: "caldeira-1" },
      { tipo: "nota", x: 10, y: 2, nota: "caldeira-2" },
      { tipo: "nota", x: 2, y: 8, nota: "caldeira-3" },
      { tipo: "decor", x: 3, y: 5, nome: "Válvula vermelha", desc: "O mostrador está travado em 2. O cano pulsa como uma artéria." },
      { tipo: "decor", x: 9, y: 5, nome: "Válvula azul", desc: "O mostrador marca 18. A agulha treme quando você respira." },
    ],
  },

  quarto: {
    nome: "Quarto de Carlito",
    subtitulo: "Sala 06 · de onde vem o Arquivo",
    seguro: true,
    piso: "madeira",
    spawn: { x: 5.5, y: 6.5, dir: -Math.PI / 2 },
    mapa: [
      "###########",
      "#.........#",
      "#..W...W..#",
      "#.........#",
      "#.........#",
      "#.........#",
      "#.........#",
      "#.........#",
      "###########",
    ],
    pontos: [
      { tipo: "porta", x: 5, y: 7, destino: "atrio", spawn: { x: 12, y: 9 }, nome: "Voltar ao Átrio" },
      { tipo: "fechadura", id: "quarto", x: 5, y: 2, nome: "Caixa de fitas", codigo: "416325", dica: "A sequência que abriu o cofre. O quarto guarda a mesma fechadura, mas cobra a resposta inteira.", final: true },
      { tipo: "nota", x: 2, y: 2, nota: "quarto-1" },
      { tipo: "nota", x: 8, y: 2, nota: "quarto-2" },
      { tipo: "nota", x: 2, y: 6, nota: "quarto-3" },
      { tipo: "decor", x: 4, y: 4, nome: "Cama vazia", desc: "O lençol tem o formato de alguém que nunca dormiu aqui." },
      { tipo: "decor", x: 6, y: 6, nome: "Fita cassete", desc: "Rótulo: CARLITO — PRIMEIRA SESSÃO. A fita está rebobinada até o fim." },
    ],
  },
};
