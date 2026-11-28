/**
 * DOSSIÊS — o acervo que o jogador lê dentro do terminal.
 *
 * Todo enigma de leitura aponta para um destes documentos. Se um fato não está
 * aqui (ou nos artefatos de /public/arquivos), o enigma não é solucionável.
 * Cada dossiê é uma lista de blocos: p (parágrafo), h (subtítulo), list, pre,
 * kv (tabela chave/valor), quote.
 */

export const DOSSIES = [
  {
    id: "d1",
    code: "ARQ. 07 / PSIC.",
    title: "Relatório de investigação",
    subtitle: "Minadiel Carballo · sujeito K. Minerva",
    body: [
      { t: "p", v: "No dia 08/11/5871, Claire e Otto Minerva se apresentaram na Quarta Expedição do Refúgio Cigarra. Deixaram para trás uma criança de 8 anos: Kali Minerva." },
      { t: "p", v: "Claire era guarda da T.U.R. e perdeu o posto por lesão. Otto era um gênio desempregado, viciado em apostas, procurado por agiotas locais. Voluntariaram-se em troca de que a T.U.R. tomasse conta do filho. O pedido nunca foi oficializado." },
      { t: "p", v: "Otto sobreviveu 49 dias fora do Refúgio. Claire, 13." },
      { t: "p", v: "Durante todo o período fora, Otto enviava cartas pedindo que fossem destinadas ao filho. Foram 86 cartas ao todo — 55 escritas por ele, 31 por Claire. Todas interceptadas pela T.U.R., que não fazia ideia de onde Kali estava." },
      { t: "h", v: "Observação do investigador" },
      { t: "p", v: "Kali aprendeu a soldar com o pai. Aprendeu a não depender de ninguém com a mãe. Quando entrou na T.U.R., sentiu olhares e cochichos nos corredores — como se soubessem exatamente quem ele era." },
      { t: "quote", v: "As 86 cartas ainda podem ser encontradas no banco de dados da T.U.R., se você tiver nível suficiente para isso." },
      { t: "sign", v: "Minadiel Carballo · Divisão de Continuidade" },
    ],
  },
  {
    id: "d2",
    code: "T.U.R. / BRIEFING",
    title: "Tactical Unit for Restoration",
    subtitle: "Documento de integração · grupo de expedição",
    body: [
      { t: "p", v: "Organização não governamental com forte influência no governo dos Refúgios. A T.U.R. construiu as principais funcionalidades que mantiveram os refúgios seguros. Uma ação que parecia benevolente — afinal, quem não quer salvar a humanidade?" },
      { t: "p", v: "A maior parte da tecnologia dos refúgios vem da T.U.R.: robôs de tarefa braçal, aparelhos de entretenimento, medicina. O ditado interno é simples: mostre resultado, independente da maneira." },
      { t: "h", v: "Sobre a adaptação" },
      { t: "p", v: "Criaturas em um ambiente novo se adaptam buscando sobreviver. Vocês são a 13ª tentativa de adaptação. Os outros 12 grupos não aprenderam isso. Esperamos que vocês aprendam, mas não estamos confiantes." },
      { t: "kv", v: [["Grupos anteriores", "12"], ["Grupo atual", "13"], ["Intervalo de retorno", "a cada 45 dias"]] },
      { t: "h", v: "Comunicações" },
      { t: "p", v: "Todos os que saem em Expedições possuem um comunicador em rede separada da rede dos Refúgios. Vocês conseguem falar entre si; nós, aqui dentro, não conseguimos alcançar vocês." },
      { t: "p", v: "Informações valem ouro. A cada 45 dias esperamos vocês nos portões do Refúgio Cigarra com anotações. Em troca, suprimentos." },
    ],
  },
  {
    id: "d3",
    code: "FICHA DE CAMPO 04",
    title: "Aisha",
    subtitle: "Levantamento de estrutura · deserto de cinzas",
    body: [
      { t: "p", v: "Localização: deserto de cinzas, quarenta quilômetros a leste da capital remanescente. Nenhuma estrada leva até lá. Chega-se andando." },
      { t: "p", v: "A estrutura é um habitat selado de planta circular, enterrado até a metade. A laje de acesso tem uma assinatura gravada à mão, na argamassa ainda mole: ISELIN. Não há outra marca de construtor em nenhum ponto do perímetro." },
      { t: "h", v: "Registro de ocupação" },
      { t: "p", v: "Moradores: 2. A construtora e a casa. Um dos dois não responde há onze anos — e não é a casa que fala comigo quando eu chamo." },
      { t: "h", v: "Mecânica" },
      { t: "p", v: "Três anéis de metal giram em torno do núcleo, em velocidades diferentes. Nunca pararam. A poeira não se acumula nos trilhos. Quando perguntei por que girar, a resposta veio de dentro da parede: porque parar é voltar." },
      { t: "quote", v: "Ela não é o nome do lugar. É o nome de quem responde quando você chama." },
      { t: "sign", v: "equipe de levantamento · 4ª entrada" },
    ],
  },
  {
    id: "d4",
    code: "PGPM 07 / COLAPSO",
    title: "Log de contenção",
    subtitle: "Corredor norte · recuperado do áudio 09",
    body: [
      { t: "p", v: "Transcrição da fita recuperada. Os tempos são relativos ao início do protocolo, não ao horário local." },
      {
        t: "pre",
        v: [
          "T+00:02:33  solicitada a presença do [CENSURADO]",
          "T+00:02:54  SCRAM autorizado pelo operador 01",
          "T+00:03:22  campo medido em 80 teslas",
          "T+00:03:43  250 teslas; medidor travado",
          "T+00:06:12  ruptura da estrutura das amarras",
          "T+00:06:36  paciente avistada no corredor norte",
          "T+00:12:40  acesso ao elevador",
          "T+00:13:04  falha catastrófica dos geradores 01–04",
          "T+00:17:38  saída do prédio; frota do pátio destruída",
          "T+00:19:00  comunicação externa offline",
          "T+00:19:40  último ping registrado; áudio interrompido",
        ].join("\n"),
      },
      { t: "p", v: "A carga ultrapassou o protocolo e, em vez de reduzir, continuou a subir. As seringas de sedação agiram como adrenalina. Quando o SCRAM foi ativado, o campo não foi interrompido — começou a aumentar de forma exponencial." },
      { t: "p", v: "Do primeiro pedido ao último ping, a instalação inteira levou menos de vinte minutos para deixar de existir." },
    ],
  },
  {
    id: "d5",
    code: "ÍNDICE / CRONOLOGIA",
    title: "Linha do tempo de Atheosis",
    subtitle: "Compilado · revisão 2.4",
    body: [
      { t: "p", v: "O índice registra seis marcos. Tudo o que veio depois é repetição de um deles." },
      { t: "kv", v: [
        ["3131", "descoberta do vírus VALID-71, o Vazio"],
        ["5860", "criação do Programa Geracional de Pesquisas Mágicas (PGPM)"],
        ["5871", "Quarta Expedição do Refúgio Cigarra · abandono de Kali"],
        ["5889", "abertura do arquivo psicológico de Eris Fortuna"],
        ["5912", "expedição secundária à superfície de Asttär"],
        ["5913", "ano corrente do índice"],
      ]},
      { t: "p", v: "O Vazio contaminou o mundo em aproximadamente cinco anos. Os domos de contenção — os Refúgios — foram construídos nesse intervalo. Nenhum registro explica de onde veio o vírus, apenas quem lucrou com ele." },
      { t: "quote", v: "Nada aqui mede o futuro. Mede o que insiste em voltar." },
    ],
  },
  {
    id: "d6",
    code: "TRANSCRIÇÃO 09",
    title: "Áudio 09 · lado B",
    subtitle: "Recuperado do corredor norte · trecho final",
    body: [
      { t: "p", v: "O trecho abaixo foi transcrito do áudio 09. A fita estava queimada nas bordas; o que sobrou são sete linhas." },
      {
        t: "pre",
        v: [
          "Cessaram os nomes no corredor.",
          "E cada porta aprendeu a calar.",
          "Não há retrato, não há autor.",
          "Só o que insiste em voltar.",
          "Um índice mede o que ficou.",
          "Resta a média — e o que ela apagou.",
          "Ainda assim, alguém anotou a hora.",
        ].join("\n"),
      },
      { t: "p", v: "O operador que transcreveu deixou uma nota na margem: “não leia as frases. Leia as bordas.”" },
    ],
  },
  {
    id: "d7",
    code: "ARQ. 86 CARTAS",
    title: "Lote de correspondência",
    subtitle: "Caixa 04 · Refúgio Cigarra",
    body: [
      { t: "p", v: "O lote foi apreendido no portão e nunca chegou ao destinatário. Cada envelope foi aberto, copiado e arquivado. Nenhum foi entregue." },
      { t: "kv", v: [
        ["Cartas escritas por Otto", "55"],
        ["Cartas escritas por Claire", "31"],
        ["Total no lote", "86"],
        ["Entregues ao destinatário", "0"],
        ["Responsável pela apreensão", "T.U.R."],
      ]},
      { t: "p", v: "A caixa continua lacrada. O destinatário nunca pediu a devolução — provavelmente porque nunca soube que ela existia." },
    ],
  },
  {
    id: "d8",
    code: "PROTOCOLO RAM",
    title: "Como este arquivo funciona",
    subtitle: "Leia antes de tentar",
    body: [
      { t: "p", v: "O índice não pede adivinhação. Cada pacote traz um artefato: um texto cifrado, um arquivo, um trecho de áudio, uma imagem. O trabalho é extrair o que está escondido e digitar o que sobra." },
      { t: "p", v: "Respostas são uma palavra ou um número. O terminal normaliza caixa, acento e espaço — não é preciso acertar a formatação." },
      { t: "h", v: "Ferramentas" },
      { t: "list", v: [
        "O próprio terminal tem decodificador: base64, hexadecimal, binário, César, Atbash, ROT13, Morse, A1Z26, Vigenère e Bacon.",
        "Metadados de imagem: qualquer leitor de EXIF serve (exiftool, Aperi'Solve, ou as propriedades do arquivo).",
        "Áudio: Audacity em modo espectrograma, com escala de frequência linear. Vale também Sonic Visualiser.",
        "Bytes escondidos: um editor hexadecimal e um descompactador resolvem quase tudo.",
        "Papel e caneta. O caderno do terminal guarda o que você descobrir, e você vai precisar dele.",
      ]},
      { t: "h", v: "Sobre a dificuldade" },
      { t: "p", v: "Os setores abrem em ordem. Cada um exige três pacotes resolvidos no anterior. Do setor 03 em diante, o artefato não entrega a resposta sozinho: ele entrega o caminho." },
      { t: "quote", v: "Se o padrão se repetir, não conserte. Só anote a hora." },
    ],
  },
];

export const DOSSIE_BY_ID = Object.fromEntries(DOSSIES.map((d) => [d.id, d]));
