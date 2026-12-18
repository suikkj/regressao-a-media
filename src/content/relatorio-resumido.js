/**
 * Versão simplificada do Relatório da L.A.I Omega (linguagem comum).
 *
 * Texto de docs/RELATORIO-RESUMIDO.md, com acertos mínimos para cumprir as
 * mesmas regras do relatório principal: sem hífen nem travessão, e sem as
 * palavras de desfecho que o teste proíbe. Blocos: p (parágrafo, com **negrito**
 * inline), ol (lista numerada) e list (lista com marcadores).
 * O relatório completo é src/content/relatorio.js.
 *
 * `setor` e `capitulo` dizem de qual capítulo do relatório cada seção do resumo
 * condensa o conteúdo; a versão simplificada aplica o mesmo portão do Relatório
 * (capituloLiberado) e esconde a seção enquanto o setor não está concluído.
 */
export const RELATORIO_RESUMIDO = {
  "titulo": "O Relatório da L.A.I Omega para quem não entende de física",
  "nota": "Versão curta e em linguagem comum. Não substitui o Relatório original. Serve para o leitor entender a ideia geral, o que é ciência de verdade, o que é modelo teórico e o que é imaginação do próprio Arquivo.",
  "secoes": [
    {
      "id": "paraqueserveestetexto",
      "setor": 1,
      "capitulo": "I",
      "titulo": "Para que serve este texto",
      "blocos": [
        {
          "t": "p",
          "v": "O Relatório é a explicação que a L.A.I Omega, a inteligência artificial criada por Kali Minerva, dá sobre o protocolo chamado de regressão à média. A voz do documento é dela. Não é uma pessoa. É uma leitora de inconsistências tentando explicar o que pode ser calculado, e separar isso do que é invenção do Arquivo."
        },
        {
          "t": "p",
          "v": "Esta é uma versão curta e em linguagem comum. Ela não substitui o Relatório original. Serve para o leitor entender a ideia geral, o que é ciência de verdade, o que é modelo teórico e o que é imaginação do próprio Arquivo."
        }
      ]
    },
    {
      "id": "aideiaemumafrase",
      "setor": 1,
      "capitulo": "II",
      "titulo": "A ideia em uma frase",
      "blocos": [
        {
          "t": "p",
          "v": "O protocolo não viaja ao passado. Ele impõe uma condição no futuro. O passado, então, se organiza para ser compatível com essa condição, como se sempre tivesse sido assim."
        },
        {
          "t": "p",
          "v": "Uma comparação possível é a de um filtro de fotos. O filtro não volta ao momento em que a foto foi tirada. Ele escolhe quais versões da foto continuam existindo. A diferença é que, aqui, o filtro age sobre histórias inteiras, e não sobre uma imagem."
        },
        {
          "t": "p",
          "v": "Outra comparação: imagine muitas estradas que levam a lugares diferentes. O protocolo não constrói uma estrada de volta. Ele diz qual destino precisa existir. As estradas que não chegam a esse destino deixam de contar."
        },
        {
          "t": "p",
          "v": "As comparações ajudam a pensar, mas não são a teoria. A teoria é mais seca: o protocolo é descrito como um filtro estatístico, não como um fluxo de informação voltando no tempo."
        }
      ]
    },
    {
      "id": "oqueoprotocolofaz",
      "setor": 1,
      "capitulo": "II",
      "titulo": "O que o protocolo faz",
      "blocos": [
        {
          "t": "p",
          "v": "O Relatório resume o efeito em três propriedades."
        },
        {
          "t": "p",
          "v": "**Primeira: sem paradoxo.** Uma história que se contradiz não tem peso. Não é uma autoridade que a proíbe. Ela simplesmente não fecha a conta. Se você tenta construir uma situação em que o passado impede o próprio futuro que a criou, o modelo não explode: ele dá peso zero a essa contradição, ou quase zero."
        },
        {
          "t": "p",
          "v": "**Segunda: sem borboleta.** O protocolo só pode mexer no que ainda não foi registrado. Uma cicatriz, uma foto, uma carta lida, uma testemunha que lembra: isso já virou registro. Registro não se desfaz. O passado é quase todo rígido porque o mundo copia tudo o tempo todo."
        },
        {
          "t": "p",
          "v": "**Terceira: com preço.** Para um ramo de história existir com certeza, os ramos em que ele não existiu são apagados da conta. O custo não é energia, não é calor, não é eletricidade. O custo é existência: algumas versões das coisas deixam de contar."
        }
      ]
    },
    {
      "id": "oquealaicorrigiu",
      "setor": 1,
      "capitulo": "I",
      "titulo": "O que a L.A.I corrigiu",
      "blocos": [
        {
          "t": "p",
          "v": "A L.A.I avisa que está na terceira versão e que a primeira tinha erros. Os principais:"
        },
        {
          "t": "ol",
          "v": [
            "**Os dois modelos de curva fechada não são iguais.** O modelo de Deutsch dá mais poder de cálculo do que o de Lloyd. Ninguém provou que a diferença é definitiva, mas ela muda o que uma instituição acredita que pode construir.",
            "**Decoerência não é um tempo em segundos.** É uma fração do tempo de relaxação. A versão antiga tratava uma conta adimensional como se fosse relógio.",
            "**O sonho não é um lugar.** É um subespaço que protege certos graus internos. Os corredores são representação da mente.",
            "**O falso vácuo não dissolve a matéria.** As massas aumentam. E não existe contagem regressiva. A taxa é constante.",
            "**Um bit por travessia só vale num caso especial.** O modelo de Deutsch e o de Lloyd medem coisas diferentes. Eles só coincidem quando a chance é metade."
          ]
        }
      ]
    },
    {
      "id": "porqueoparadoxonaoaparece",
      "setor": 2,
      "capitulo": "IV",
      "titulo": "Por que o paradoxo não aparece",
      "blocos": [
        {
          "t": "p",
          "v": "O capítulo mais difícil do Relatório é o que tenta mostrar por que o paradoxo não explode. Em linguagem comum, a ideia é esta: em vez de o passado mandar uma mensagem ao futuro, o futuro funciona como uma condição que o passado precisa satisfazer."
        },
        {
          "t": "p",
          "v": "O Relatório testa dois modelos de \"curva fechada no tempo\", que seriam situações em que um pedaço do futuro volta e interage com o passado."
        },
        {
          "t": "p",
          "v": "No primeiro, o de Deutsch, a conta é montada como um ponto fixo: o estado que sai da curva precisa ser igual ao que entrou. Quando se testa o caso mais simples, o resultado não é uma proibição do paradoxo. O modelo aceita uma mistura de possibilidades, e a probabilidade de uma contradição total pode chegar a metade. Isso é desconfortável. O modelo não transforma o paradoxo em impossível. Transforma em moeda."
        },
        {
          "t": "p",
          "v": "No segundo, o de Lloyd, o futuro funciona como uma seleção posterior. O passado é o conjunto de histórias que sobrevive a um filtro aplicado depois. Perto de uma contradição total, o peso do ramo cai muito rápido, de forma quadrática. Isso não é uma força que impede o paradoxo. É um filtro que quase não deixa passar as histórias incompatíveis."
        },
        {
          "t": "p",
          "v": "A conclusão do Relatório é importante: a regressão à média não vence o passado. Ela escolhe entre histórias que já eram compatíveis. O que parece milagre é seleção, não força."
        }
      ]
    },
    {
      "id": "porqueamediadanomeaoprotocolo",
      "setor": 2,
      "capitulo": "IV",
      "titulo": "Por que a média dá nome ao protocolo",
      "blocos": [
        {
          "t": "p",
          "v": "A regressão à média é uma ideia de estatística, conhecida desde Galton. Se duas medidas estão correlacionadas, uma medida muito extrema numa delas tende a ser menos extrema na outra. Exemplo simples: pais muito altos tendem a ter filhos altos, mas não tão altos quanto eles, em média. O extremo é puxado de volta para o centro."
        },
        {
          "t": "p",
          "v": "Não existe força nenhuma nisso. É só probabilidade. O extremo não é punido. Ele é diluído."
        },
        {
          "t": "p",
          "v": "O Relatório usa essa ideia como metáfora do protocolo. O efeito depende de três botões: o quanto a população varia, o quanto uma característica está ligada à outra e onde se faz o corte. Se alguém diz que aumentou o efeito sem mexer em nenhum desses três, não está usando essa equação."
        }
      ]
    },
    {
      "id": "oqueeregistroeoqueesoumamarca",
      "setor": 2,
      "capitulo": "IV",
      "titulo": "O que é registro e o que é só uma marca",
      "blocos": [
        {
          "t": "p",
          "v": "Esta é a distinção mais importante para entender o resto."
        },
        {
          "t": "p",
          "v": "Uma **marca** é um fato guardado em um lugar só. A coisa mais recente que alguém viu. Uma carta que ninguém abriu. Uma voz que passou pela antena e ninguém ouviu. A marca é verdadeira, mas ainda é mole. Enquanto existir em uma cópia só, o protocolo ainda pode reescrever essa marca."
        },
        {
          "t": "p",
          "v": "Um **registro** é uma marca que foi copiada. Uma foto, uma cicatriz que outra pessoa tocou, uma ficha com selo, uma testemunha que lembra. A partir da segunda cópia independente, o fato não mora mais em uma pessoa só. Mora entre as cópias. Nenhuma delas sozinha consegue desfazer o fato."
        },
        {
          "t": "p",
          "v": "É por isso que o passado é quase todo rígido. O mundo copia tudo, o tempo todo, em todas as direções. E é por isso que o labirinto é diferente: quem chega lá traz as últimas horas em uma cópia só. É essa cópia que o lugar cobra."
        },
        {
          "t": "p",
          "v": "Ler também conta. Cada vez que o jogador lê um pacote, ele vira a segunda cópia daquela informação. A marca vira registro. O Relatório resume isso de um jeito forte: ler é congelar."
        }
      ]
    },
    {
      "id": "porqueopresentenaomudanafrentedetodomundo",
      "setor": 3,
      "capitulo": "V",
      "titulo": "Por que o presente não muda na frente de todo mundo",
      "blocos": [
        {
          "t": "p",
          "v": "A parte que mais confunde é esta: se o passado é reorganizado, por que o presente não parece mudar?"
        },
        {
          "t": "p",
          "v": "A resposta do Relatório é que o presente não é uma coisa que estava aqui antes e foi trocada por outra. O presente é o resultado da história que foi selecionada. Quando a condição do futuro escolhe uma história, essa história passa a ser a única que existiu. Não fica um \"antes\" guardado em algum lugar para comparar."
        },
        {
          "t": "p",
          "v": "Se alguém lembrasse da versão anterior, essa lembrança seria um registro, e o registro travaria a mudança. Por isso o preço do protocolo é apagar registros. O que poderia testemunhar a reescrita é justamente o que é cobrado."
        }
      ]
    },
    {
      "id": "porqueosonhonaoeumcomodo",
      "setor": 4,
      "capitulo": "VI",
      "titulo": "Por que o sonho não é um cômodo",
      "blocos": [
        {
          "t": "p",
          "v": "O Relatório corrige a ideia de que o sonho seria um lugar físico, com paredes e corredores feitos de matéria. O que existe, na física, é um espaço de estados em que certos graus internos ficam protegidos do ruído. A L.A.I chama isso de subespaço livre de decoerência."
        },
        {
          "t": "p",
          "v": "Em linguagem comum: é como uma região em que o ruído externo não consegue distinguir duas situações e, por isso, não consegue estragar a combinação entre elas. Não é um esconderijo. É uma proteção sobre um tipo de informação, não sobre um espaço."
        },
        {
          "t": "p",
          "v": "O labirinto pode ter corredores na experiência de quem está dentro. O Relatório diz que a geografia é representação. A física não tem paredes ali. O que existe é a relação entre o estado, o ruído e os registros. Um único registro local, visto de um jeito desigual, quebra a proteção."
        }
      ]
    },
    {
      "id": "porqueatrajetoriadeumapessoaeclassica",
      "setor": 2,
      "capitulo": "IV",
      "titulo": "Por que a trajetória de uma pessoa é clássica",
      "blocos": [
        {
          "t": "p",
          "v": "A física quântica permite, em princípio, que um objeto esteja em uma superposição de caminhos. Por que uma pessoa não é vista em dois lugares ao mesmo tempo?"
        },
        {
          "t": "p",
          "v": "O Relatório responde em duas etapas. Primeiro, para objetos com massa, os caminhos que se afastam do caminho comum perdem coerência por fases que se cancelam. Quanto maior a massa, mais rápido isso acontece. Uma pessoa tem uma massa enorme para os padrões atômicos, então só o caminho clássico sobrevive na prática."
        },
        {
          "t": "p",
          "v": "Segundo, o ambiente está sempre copiando a posição dos objetos. Cada fóton que sai de uma coisa carrega informação sobre onde ela estava. Isso é decoerência: o ambiente registra o presente o tempo todo. É essa cópia contínua que impede que a superposição dure."
        },
        {
          "t": "p",
          "v": "O protocolo não age sobre a posição das pessoas. Age sobre o peso das histórias. São coisas diferentes."
        }
      ]
    },
    {
      "id": "opreconaoeenergiaepossibilidadeapagada",
      "setor": 4,
      "capitulo": "VI",
      "titulo": "O preço: não é energia, é possibilidade apagada",
      "blocos": [
        {
          "t": "p",
          "v": "O Relatório insiste neste ponto porque é fácil confundir. O protocolo não gasta joules. Não existe um \"custo térmico\" sendo pago. O custo é ontológico: ramos de história que não sobrevivem deixam de contar."
        },
        {
          "t": "p",
          "v": "Se a chance de uma pessoa sobreviver sem intervenção é p, o protocolo exige o ramo em que ela sobreviveu. A conta então renormaliza o que sobrou. A fração apagada depende de p. Se p é metade, apaga metade das possibilidades. Se p é uma em mil, quase tudo é apagado."
        },
        {
          "t": "p",
          "v": "O Relatório também separa duas contas que não são a mesma coisa. O modelo de Deutsch mede uma perda de pureza que, num caso específico, dá um bit por travessia. O modelo de Lloyd mede a fração de medida apagada e a informação apagada. As duas contas só coincidem quando a chance é metade. Fora disso, dizer \"um bit por travessia\" é repetir uma versão antiga e errada."
        }
      ]
    },
    {
      "id": "assetecontasemlinguagemcomum",
      "setor": 2,
      "capitulo": "IV",
      "titulo": "As sete contas em linguagem comum",
      "blocos": [
        {
          "t": "p",
          "v": "O capítulo IV chama de \"as sete contas\" os sete blocos de argumento do Relatório. Em resumo:"
        },
        {
          "t": "ol",
          "v": [
            "**Por que o paradoxo não acontece.** O modelo de Deutsch aceita uma mistura de histórias em vez de proibir a contradição. O de Lloyd aplica um filtro depois e faz o peso das histórias incompatíveis cair perto de zero. A regressão seleciona histórias compatíveis. Não vence o passado.",
            "**A parte que é só estatística.** A regressão à média puxa extremos para o centro. Não há força, só probabilidade. É a metáfora do protocolo.",
            "**A condição vem do futuro.** Dois filtros, um no começo e outro mais adiante, mudam a estatística do que aconteceu no meio. O futuro não manda sinal. Ele restringe o que pode ter acontecido.",
            "**Por que uma pessoa é clássica.** A massa faz os caminhos alternativos perderem coerência. O ambiente copia a posição e impede a superposição de durar.",
            "**A decoerência.** O ambiente registra tudo o que acontece. Só o que ainda não foi registrado pode ser reescrito. Uma marca em uma cópia ainda é mole. Um registro em duas cópias não se desfaz.",
            "**O sonho é um subespaço.** Não é um lugar. É uma região em que certos graus internos ficam protegidos do ruído. Os corredores são representação.",
            "**O preço.** Salvar um ramo apaga os outros. O custo é existência, não energia. As versões que não sobrevivem não são compensadas."
          ]
        }
      ]
    },
    {
      "id": "oqueecienciarealeoqueeinvencaodoarquivo",
      "setor": 6,
      "capitulo": "VIII",
      "titulo": "O que é ciência real e o que é invenção do Arquivo",
      "blocos": [
        {
          "t": "p",
          "v": "O Relatório faz uma tabela de camadas. A ideia é não misturar quatro coisas:"
        },
        {
          "t": "p",
          "v": "**Teorema.** Uma consequência que sai das definições. Exemplos: a regressão à média, a regra ABL, a entropia de um estado misto."
        },
        {
          "t": "p",
          "v": "**Fato medido.** Algo observado em laboratório. Exemplos: decoerência, valores fracos, o limite de Landauer, campos magnéticos de 100 tesla em pulsos."
        },
        {
          "t": "p",
          "v": "**Interpretação.** Uma leitura filosófica que vai além do que foi medido. Exemplo: dizer que o passado é realmente retrocausal, ou que os valores fracos são a \"verdadeira\" propriedade de uma partícula."
        },
        {
          "t": "p",
          "v": "**Postulado do Arquivo.** Uma invenção da história para o protocolo funcionar. Exemplos: a PGPM, o Portão, a mana, a Fase Eletrônica, a ideia de que o protocolo pode ser construído."
        },
        {
          "t": "p",
          "v": "O Relatório não prova que viagem no tempo existe. Nenhuma das contas prova isso. O que elas mostram é consistência interna: se você aceitar os postulados, o protocolo sai com as propriedades que o Arquivo exige. As peças são reais. A montagem é do Arquivo."
        }
      ]
    },
    {
      "id": "asseisregrasdekali",
      "setor": 3,
      "capitulo": "V",
      "titulo": "As seis regras de Kali",
      "blocos": [
        {
          "t": "p",
          "v": "Kali deixou seis regras antes de descer. Em linguagem simples:"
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
          "v": "A sexta regra é a mais importante para a história. Kali tem a formulação, não o código. Sabe calcular o peso. Não sabe construir o aparelho."
        }
      ]
    },
    {
      "id": "oqueorelatorionaoafirma",
      "setor": 4,
      "capitulo": "VI",
      "titulo": "O que o Relatório não afirma",
      "blocos": [
        {
          "t": "p",
          "v": "O capítulo VI responde às objeções mais óbvias. Em resumo:"
        },
        {
          "t": "list",
          "v": [
            "Curvas fechadas no tempo são não lineares e, em princípio, permitiriam sinalização. O Relatório reconhece a crítica e declara o limite: a não linearidade fica confinada ao ato de intervenção, por postulado.",
            "Decoerência não resolve o problema da medição. O Relatório concorda. Ele não afirma colapso. Fala de recondicionamento de probabilidades.",
            "A regra ABL vale para medições ideais. O uso dela para falar do que \"teria acontecido\" é contestado. A posição do Relatório é que a sensibilidade é estatística, não um sinal.",
            "Valores fracos são médias condicionadas. Foram medidos, podem ser complexos e cair fora do espectro. Não são o \"valor real\" de uma partícula isolada.",
            "O protocolo não tem orçamento de energia. O custo é medida apagada, não calor. Dizer que apagar um ramo custa energia térmica é fisicamente falso.",
            "O sonho não é um lugar. É um subespaço de graus internos. A geografia é representação.",
            "O falso vácuo não é uma arma. A taxa é constante, a barreira é astronômica, e não existe contagem regressiva. Uma instituição que apresenta uma data está mentindo ou está errada.",
            "A PGPM não explica a física. Mana, Portão e Fase Eletrônica são vocabulário do mundo. Não substituem nenhuma das peças reais."
          ]
        }
      ]
    },
    {
      "id": "paraguardaremdezlinhas",
      "setor": 6,
      "capitulo": "VIII",
      "titulo": "Para guardar em dez linhas",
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
      "setor": 6,
      "capitulo": "VIII",
      "titulo": "O que este Relatório não é",
      "blocos": [
        {
          "t": "p",
          "v": "Não é uma prova de viagem no tempo. Não é um manual de construção. Não é uma biografia. Não conta o destino dos personagens. É a tentativa de uma inteligência artificial de explicar, sem pedir fé, o que o protocolo cobra e por que ele não explode em paradoxo."
        },
        {
          "t": "p",
          "v": "O método, em resumo, é simples: todo número tem dono, toda camada tem nome, todo efeito tem preço, o personagem pode errar, a instituição pode mentir, e o narrador não pode mentir sobre o que o personagem disse."
        }
      ]
    }
  ]
};
