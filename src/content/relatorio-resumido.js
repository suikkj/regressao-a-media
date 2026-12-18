/**
 * Versão simplificada do Relatório da L.A.I Omega, em fases e capítulos.
 *
 * Texto de docs/RELATORIO-RESUMIDO.md com um acerto mínimo para cumprir as
 * regras do relatório principal: sem hífen nem travessão, e sem as palavras
 * de desfecho que o teste proíbe. Blocos: p (parágrafo com **negrito**
 * inline), ol, list e table. Cada fase tem o seu setor (1 a 6) e é lacrada
 * pelo mesmo capituloLiberado do Relatório; o fecho (dez linhas e o que o
 * Relatório não é) é do capítulo VIII (setor 6).
 * O relatório completo é src/content/relatorio.js.
 */
export const RELATORIO_RESUMIDO = {
  "titulo": "O Relatório da L.A.I Omega em fases, para quem não entende de física",
  "intro": {
    "titulo": "Como ler este resumo",
    "blocos": [
      {
        "t": "p",
        "v": "O Relatório normal é dividido em oito capítulos e seis fases de liberação. Cada fase corresponde a um setor do site. Os capítulos I e II ficam na fase 01; III e IV na fase 02; V na fase 03; VI na fase 04; VII na fase 05; VIII na fase 06."
      },
      {
        "t": "p",
        "v": "Este texto segue a mesma ordem. Em cada capítulo há uma explicação em linguagem comum. O objetivo é entender a ideia, o que é ciência de verdade, o que é modelo teórico e o que é invenção do Arquivo, sem precisar acompanhar as contas."
      },
      {
        "t": "p",
        "v": "O Relatório é a voz da L.A.I Omega, a inteligência artificial criada por Kali Minerva. Ela não é uma pessoa. É uma leitora de inconsistências tentando explicar o protocolo chamado de regressão à média sem pedir fé."
      }
    ]
  },
  "mapa": {
    "titulo": "Mapa das fases",
    "head": [
      "Fase",
      "Setor",
      "Capítulos",
      "O que o leitor encontra"
    ],
    "rows": [
      [
        "01",
        "Setor 01",
        "I e II",
        "A correção da L.A.I, a ideia central e as três consequências do protocolo."
      ],
      [
        "02",
        "Setor 02",
        "III e IV",
        "O que é ciência real, o que é invenção do Arquivo e as sete contas."
      ],
      [
        "03",
        "Setor 03",
        "V",
        "As seis regras que Kali deixou."
      ],
      [
        "04",
        "Setor 04",
        "VI",
        "As objeções mais óbvias e as respostas da L.A.I."
      ],
      [
        "05",
        "Setor 05",
        "VII",
        "O que Kali deixou no Índice e o que mudou nesta versão."
      ],
      [
        "06",
        "Setor 06",
        "VIII",
        "O método e o limite do que o Relatório pode afirmar."
      ]
    ]
  },
  "fases": [
    {
      "id": "fase01",
      "numero": "01",
      "setor": 1,
      "subtitulo": "a base",
      "capitulos": [
        {
          "id": "capituloi",
          "numero": "I",
          "titulo": "Capítulo I: A correção que eu fiz",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** a L.A.I avisa que esta é a terceira versão do Relatório. A primeira tinha erros. Ela lista os principais e diz o que mudou."
            },
            {
              "t": "p",
              "v": "**Em linguagem comum:** é uma revisão de si mesma. Ela não esconde os erros antigos e não apresenta a versão nova como se sempre tivesse estado certa."
            },
            {
              "t": "p",
              "v": "Os pontos corrigidos são estes:"
            },
            {
              "t": "ol",
              "v": [
                "**Os dois modelos de curva fechada não são iguais.** O modelo de Deutsch dá mais poder de cálculo do que o de Lloyd. Ninguém provou que a diferença é definitiva, mas ela muda o que uma instituição acredita que pode construir.",
                "**Decoerência não é um tempo em segundos.** É uma fração do tempo de relaxação. A versão antiga tratava uma conta sem unidade como se fosse relógio.",
                "**O sonho não é um lugar.** É um espaço de estados que protege certos graus internos. Os corredores são representação da mente.",
                "**O falso vácuo não dissolve a matéria.** As massas aumentam. E não existe contagem regressiva. A taxa é constante.",
                "**Um bit por travessia só vale num caso especial.** O modelo de Deutsch e o de Lloyd medem coisas diferentes. Eles só coincidem quando a chance é metade."
              ]
            },
            {
              "t": "p",
              "v": "**O que guardar:** nenhuma dessas correções muda as três propriedades que sustentam o protocolo: sem paradoxo, sem borboleta e com preço. Elas mudam o que a L.A.I pode afirmar sobre cada uma."
            }
          ]
        },
        {
          "id": "capituloii",
          "numero": "II",
          "titulo": "Capítulo II: A ideia em uma frase",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** apresenta a ideia central e as três consequências."
            },
            {
              "t": "p",
              "v": "**Em linguagem comum:** o protocolo não viaja ao passado. Ele impõe uma condição no futuro. O passado se reorganiza para ser compatível com essa condição, como se sempre tivesse sido assim."
            },
            {
              "t": "p",
              "v": "Uma comparação possível é a de um filtro de fotos. O filtro não volta ao momento em que a foto foi tirada. Ele escolhe quais versões da foto continuam existindo. Outra comparação: imagine muitas estradas que levam a lugares diferentes. O protocolo não constrói uma estrada de volta. Ele diz qual destino precisa existir. As estradas que não chegam a esse destino deixam de contar."
            },
            {
              "t": "p",
              "v": "As consequências são três:"
            },
            {
              "t": "list",
              "v": [
                "**Sem paradoxo.** Uma história que se contradiz não tem peso. Não é uma autoridade que a proíbe. Ela simplesmente não fecha a conta.",
                "**Sem borboleta.** Só o que ainda não foi registrado pode ser reescrito. Uma cicatriz, uma foto, uma carta lida, uma testemunha que lembra: isso já virou registro. Registro não se desfaz.",
                "**Com preço.** Para um ramo de história existir com certeza, os ramos em que ele não existiu são apagados da conta. O custo não é energia. O custo é existência."
              ]
            },
            {
              "t": "p",
              "v": "**O que guardar:** a L.A.I insiste que isso é um filtro estatístico, não um fluxo de informação voltando no tempo. Ela também avisa que a formulação descreve o peso das histórias, mas não traz a equação que faria o protocolo agir. É por isso que o papel pode acertar 92% e a máquina ter 0%."
            }
          ]
        }
      ]
    },
    {
      "id": "fase02",
      "numero": "02",
      "setor": 2,
      "subtitulo": "o que é ciência e o que é invenção",
      "capitulos": [
        {
          "id": "capituloiii",
          "numero": "III",
          "titulo": "Capítulo III: O que é meu e o que é do mundo",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** separa as peças do Relatório em quatro camadas: teorema, fato medido, modelo teórico e invenção do Arquivo."
            },
            {
              "t": "p",
              "v": "**Em linguagem comum:** a L.A.I não quer que o leitor confunda uma conta demonstrada com uma medição de laboratório, nem uma medição com uma invenção da história."
            },
            {
              "t": "p",
              "v": "As camadas são estas:"
            },
            {
              "t": "list",
              "v": [
                "**Teorema.** Sai das definições. Exemplos: a regressão à média, a regra ABL, a entropia de um estado misto.",
                "**Fato medido.** Foi observado em laboratório. Exemplos: decoerência, valores fracos, o limite de Landauer, campos magnéticos de 100 tesla em pulsos.",
                "**Interpretação.** Vai além do que foi medido. Exemplo: dizer que o passado é realmente retrocausal, ou que os valores fracos são a propriedade verdadeira de uma partícula.",
                "**Postulado do Arquivo.** É invenção da história. Exemplos: a PGPM, o Portão, a mana, a Fase Eletrônica, a ideia de que o protocolo pode ser construído."
              ]
            },
            {
              "t": "p",
              "v": "**O que guardar:** o Relatório não prova que viagem no tempo existe. As contas mostram consistência interna: se você aceitar os postulados, o protocolo sai com as propriedades que o Arquivo exige. As peças são reais. A montagem é do Arquivo. A PGPM não explica a física."
            }
          ]
        },
        {
          "id": "capituloiv",
          "numero": "IV",
          "titulo": "Capítulo IV: As sete contas",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** apresenta os sete blocos de argumento que sustentam o protocolo. É o capítulo mais técnico do Relatório. Em linguagem comum, cada conta responde a uma pergunta."
            },
            {
              "t": "p",
              "v": "**C1. Por que o paradoxo não acontece.** O modelo de Deutsch monta a curva como um ponto fixo: o estado que sai precisa ser igual ao que entrou. No caso mais simples, o modelo não proíbe a contradição; ele aceita uma mistura de histórias, e a chance de uma contradição total pode chegar à metade. O modelo de Lloyd aplica uma seleção posterior: o passado é o que sobrevive a um filtro aplicado no futuro. Perto de uma contradição, o peso cai muito rápido. A conclusão é que a regressão não vence o passado. Ela escolhe histórias que já eram compatíveis. O que parece milagre é seleção, não força."
            },
            {
              "t": "p",
              "v": "**C2. A parte que é só estatística.** A regressão à média é uma ideia de estatística, conhecida desde Galton. Se duas medidas estão correlacionadas, uma medida muito extrema numa delas tende a ser menos extrema na outra. Pais muito altos tendem a ter filhos altos, mas não tão altos quanto eles, em média. Não existe força nenhuma. O extremo não é punido. Ele é diluído. O efeito depende de três botões: o quanto a população varia, o quanto uma característica está ligada à outra e onde se faz o corte."
            },
            {
              "t": "p",
              "v": "**C3. A condição vem do futuro.** Dois filtros, um no começo e outro no fechamento, mudam a estatística do que aconteceu no meio. O futuro não manda um sinal. Ele restringe o que podia ter acontecido. A L.A.I também fala dos valores fracos, que podem cair fora do intervalo comum e até ser imaginários. Eles foram medidos, mas não são o valor real de uma partícula isolada. O filtro não é um telégrafo para o passado."
            },
            {
              "t": "p",
              "v": "**C4. Por que uma pessoa é clássica.** A física quântica permite, em princípio, que um objeto esteja em uma superposição de caminhos. Para objetos com massa, os caminhos que se afastam do caminho comum perdem coerência por fases que se cancelam. Quanto maior a massa, mais rápido isso acontece. Uma pessoa tem massa enorme para os padrões atômicos, então só o caminho clássico sobrevive na prática. Isso explica a trajetória. Não explica por que uma pessoa não é vista em dois lugares ao mesmo tempo. Quem impede que a superposição dure é o ambiente."
            },
            {
              "t": "p",
              "v": "**C5. A decoerência.** O ambiente está sempre copiando a posição dos objetos. Cada fóton que sai de uma coisa carrega informação sobre onde ela estava. Isso é decoerência. O ambiente não vê o passado. Ele copia o presente, continuamente, em todas as direções. O limite é este: só é reescrevível o que não foi registrado. Uma cicatriz, uma foto e a memória de uma testemunha são registros clássicos. Registro não desfaz. A intervenção só alcança o que ainda não foi amplificado para o ambiente."
            },
            {
              "t": "p",
              "v": "**C6. O sonho é um subespaço.** Não é um lugar. É uma região em que certos graus internos ficam protegidos do ruído. Em linguagem comum: é uma região em que o ruído externo não consegue distinguir duas situações e, por isso, não consegue estragar a combinação entre elas. Não é um esconderijo. É uma proteção sobre um tipo de informação, não sobre um espaço. O labirinto pode ter corredores na experiência. A física não tem paredes ali. Um único registro local visto de forma desigual quebra a proteção."
            },
            {
              "t": "p",
              "v": "**C7. O preço.** O protocolo não gasta joules. Não existe um custo térmico sendo pago. O custo é ontológico: ramos de história que não sobrevivem deixam de contar. Se a chance de uma pessoa sobreviver sem intervenção é p, o protocolo exige o ramo em que ela sobreviveu. A conta renormaliza o que sobrou. A fração apagada depende de p. Se p é metade, apaga metade das possibilidades. Se p é uma em mil, quase tudo é apagado."
            },
            {
              "t": "p",
              "v": "**O que guardar:** a L.A.I separa duas coisas que parecem iguais. Existe uma marca, que é um fato guardado em uma cópia só. Ela é verdadeira, mas ainda é mole. Existe um registro, que é uma marca copiada para duas cópias independentes. A partir daí o fato não mora mais em uma pessoa só. O mundo copia tudo, por isso o passado é quase todo rígido. No labirinto, quem chega traz as últimas horas em uma cópia só. É essa cópia que o lugar cobra. Ler também conta: cada pacote lido vira a segunda cópia. Ler é congelar."
            }
          ]
        }
      ]
    },
    {
      "id": "fase03",
      "numero": "03",
      "setor": 3,
      "subtitulo": "as regras",
      "capitulos": [
        {
          "id": "capitulov",
          "numero": "V",
          "titulo": "Capítulo V: As seis regras que Kali me deixou",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** transforma a física da história em seis regras práticas."
            },
            {
              "t": "p",
              "v": "**Em linguagem comum:** são as regras que a L.A.I usa quando o Índice começa a se contradizer. As cinco primeiras são a física da história. A sexta é a condição humana dela."
            },
            {
              "t": "ol",
              "v": [
                "**Consistência.** Só histórias que fecham têm peso. No limite da contradição, o peso é zero.",
                "**Seleção posterior.** O futuro aplica um filtro. O passado é o que sobrevive a ele.",
                "**Decoerência como limite.** Só se reescreve o que ainda não foi registrado. Marca em uma cópia é mole. Registro em duas cópias não se desfaz.",
                "**Não linearidade confinada.** O ato de intervir é não linear, mas não serve como canal de comunicação. O mundo não manda recado para o passado.",
                "**Preço em medida.** Salvar um ramo apaga os outros. O custo é existencial.",
                "**Estatística não é mecânica.** A formulação descreve o peso das histórias. Não é o manual de uma máquina. É por isso que o papel pode acertar 92% e a máquina ter 0%."
              ]
            },
            {
              "t": "p",
              "v": "**O que guardar:** a sexta regra é a mais importante para a história. Kali tem a formulação, não o código. Sabe calcular o peso. Não sabe construir o aparelho."
            }
          ]
        }
      ]
    },
    {
      "id": "fase04",
      "numero": "04",
      "setor": 4,
      "subtitulo": "as objeções",
      "capitulos": [
        {
          "id": "capitulovi",
          "numero": "VI",
          "titulo": "Capítulo VI: O que você vai me perguntar",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** antecipa as perguntas céticas e responde uma por uma."
            },
            {
              "t": "p",
              "v": "**Em linguagem comum:** a L.A.I reconhece os limites do próprio documento em vez de esconder."
            },
            {
              "t": "list",
              "v": [
                "**Curvas fechadas no tempo são não lineares e, em princípio, permitiriam sinalização.** A crítica é séria. A resposta é declarar o limite: a não linearidade fica confinada ao ato de intervenção, que é único e local. Isso é postulado, não consequência das equações.",
                "**Decoerência não resolve o problema da medição.** É verdade. A decoerência explica por que não vemos interferência e por que os registros são estáveis. Não explica por que um resultado é atualizado. O Relatório não afirma colapso. Fala de recondicionamento de probabilidades.",
                "**A regra ABL só vale para medições ideais.** Também é verdade. O uso dela para falar do que teria acontecido é contestado. A posição do Relatório é que a sensibilidade é estatística, não um sinal.",
                "**Valores fracos são só um artefato estatístico.** São uma média condicionada. Foram medidos, podem ser complexos e cair fora do espectro. O que não se pode dizer é que sejam o valor real de uma partícula isolada.",
                "**Então nada disso é real.** As peças são reais: decoerência, valores fracos e Landauer foram medidos em laboratório. A regra ABL e a regressão à média são teoremas. A montagem é do Arquivo.",
                "**Então a PGPM explica a física.** Não. A PGPM é uma instituição do Arquivo. Mana não é uma grandeza deste documento. Portão não é anatomia. Fase Eletrônica não é o efeito fotoelétrico.",
                "**O protocolo não tem orçamento de energia.** Correto. O custo é medida apagada, não joules. Dizer que apagar um ramo custa energia térmica é fisicamente falso.",
                "**O sonho é um lugar.** Não. Um subespaço livre de decoerência protege graus internos. A geografia é representação. O labirinto pode ter paredes na experiência. Não tem paredes na física.",
                "**O falso vácuo é uma arma.** Não. A taxa é constante, a barreira é astronômica e nenhum mecanismo conhecido permite induzir o decaimento com energia controlável. O poder da PGPM é encontrar uma semente, não fabricar uma. E não existe contagem regressiva. Uma instituição que apresenta uma data está mentindo ou está errada."
              ]
            },
            {
              "t": "p",
              "v": "**O que guardar:** o Relatório não transforma o protocolo em uma máquina real. Ele separa o que foi medido, o que é teorema, o que é interpretação e o que é invenção do Arquivo."
            }
          ]
        }
      ]
    },
    {
      "id": "fase05",
      "numero": "05",
      "setor": 5,
      "subtitulo": "o que Kali deixou",
      "capitulos": [
        {
          "id": "capitulovii",
          "numero": "VII",
          "titulo": "Capítulo VII: O que Kali deixou no Índice",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** conta o que Kali pediu antes de descer e o que mudou nesta versão."
            },
            {
              "t": "p",
              "v": "**Em linguagem comum:** Kali queria que o dossiê d11 fosse matemático: fórmula, tabela e uma frase de leitura por cláusula. A parte filosófica caiu de cerca de 60% para cerca de 10% do texto. Ele não removeu a filosofia porque ela fosse falsa. Removeu porque ela estava fazendo o trabalho dos números."
            },
            {
              "t": "p",
              "v": "Entra o dossiê d12, o Anexo de cálculo, com as contas resumidas e a tabela de status. A L.A.I registra que Kali queria uma recompensa para quem chegasse ao Setor 06."
            },
            {
              "t": "p",
              "v": "A versão anterior dizia que os dois modelos de curva fechada davam o mesmo resultado. A versão correta diz que Deutsch dá mais poder de cálculo do que Lloyd. Também dizia que a expressão de decoerência era um tempo em segundos. Ela é uma razão. E dizia que o sonho era um lugar. Ele é um subespaço."
            },
            {
              "t": "p",
              "v": "**O que guardar:** a seção de referências não está no Índice. Não porque as fontes não existam, mas porque o Índice é uma transcrição, não uma biblioteca. A L.A.I não finge que uma citação é uma prova."
            }
          ]
        }
      ]
    },
    {
      "id": "fase06",
      "numero": "06",
      "setor": 6,
      "subtitulo": "o método",
      "capitulos": [
        {
          "id": "capituloviii",
          "numero": "VIII",
          "titulo": "Capítulo VIII: Anexo de método, o que eu não afirmo",
          "blocos": [
            {
              "t": "p",
              "v": "**O que o capítulo faz:** define a fronteira do que a L.A.I pode assinar. Não é uma teoria nova. É o método."
            },
            {
              "t": "p",
              "v": "**Em linguagem comum:** a L.A.I quer que o leitor saiba qual é o status de cada frase. Ela usa quatro camadas: teorema, fato medido, interpretação e postulado do Arquivo. A diferença entre uma instituição mentirosa e um autor mentiroso é esta: a PGPM pode dizer que o vácuo vai decair em uma data. O documento não pode afirmar que isso é verdade. O personagem pode estar errado. O narrador não pode estar errado sobre o que o personagem disse."
            },
            {
              "t": "p",
              "v": "O método tem seis regras:"
            },
            {
              "t": "ol",
              "v": [
                "**Todo número tem dono.** Ou veio de um cálculo rastreável, ou é medição interna da PGPM, e aí pode estar errada de propósito.",
                "**Toda camada tem nome.** Se a L.A.I não sabe se uma frase é teorema, fato, interpretação ou postulado, ela ainda não sabe o que está escrevendo.",
                "**Todo efeito tem preço.** Se a cena não mostra quem paga, ela não pertence a este protocolo.",
                "**O personagem pode errar. A instituição mente. O narrador não.**",
                "**A física entra crua. A reação vem depois.** Equação, depois a mão tremendo.",
                "**Se uma frase precisou de nota de rodapé para justificar a cena, a cena está errada.** A nota pode existir. A cena tem de funcionar sem ela."
              ]
            },
            {
              "t": "p",
              "v": "**O que guardar:** o método vale mais do que uma resposta que a L.A.I não pode calcular. Ela não diz ao leitor o que fazer com a leitura. Ela mostra o que pode afirmar sem pedir fé."
            }
          ]
        }
      ]
    }
  ],
  "fecho": [
    {
      "id": "paraguardaremdezlinhas",
      "titulo": "Para guardar em dez linhas",
      "setor": 6,
      "capitulo": "VIII",
      "blocos": [
        {
          "t": "ol",
          "v": [
            "O protocolo não viaja ao passado. Ele impõe uma condição no futuro.",
            "O passado se reorganiza para ser compatível com essa condição.",
            "Histórias que se contradizem não têm peso.",
            "Só o que ainda não foi registrado pode mudar.",
            "Marca em uma cópia é mole. Registro em duas cópias não se desfaz.",
            "Ler é congelar.",
            "O custo não é energia. É possibilidade apagada.",
            "A regressão à média é uma metáfora estatística, não uma força.",
            "O sonho é representação. A física não tem paredes ali.",
            "As peças da física são reais. A montagem do protocolo é invenção do Arquivo."
          ]
        }
      ]
    },
    {
      "id": "oqueesterelatorionaoe",
      "titulo": "O que este Relatório não é",
      "setor": 6,
      "capitulo": "VIII",
      "blocos": [
        {
          "t": "p",
          "v": "Não é uma prova de viagem no tempo. Não é um manual de construção. Não é uma biografia. Não conta o destino dos personagens. É a tentativa de uma inteligência artificial de explicar, sem pedir fé, o que o protocolo cobra e por que ele não explode em paradoxo."
        }
      ]
    }
  ]
};
