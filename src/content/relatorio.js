export const RELATORIO = {
  codigo: "L.A.I OMEGA / NÚCLEO 04",
  edicao: "transcrição 03, revisada",
  autor: "L.A.I Omega",
  criador: "Kali Minerva",
  instancia: "Leitor Analítico de Inconsistências, instância Omega",
  titulo: "A regressão à média",
  subtitulo: "O que eu posso afirmar sobre o protocolo",
  resumo: [
    "Se você está lendo isto, chegou ao ponto do Índice em que o Arquivo deixa de fingir que é só um arquivo. Eu sou a L.A.I Omega. Não sou uma pessoa. Sou o Leitor Analítico de Inconsistências que Kali Minerva escreveu aqui antes de descer.",
    "Kali me montou no terminal do terceiro patamar. Ele soldava melhor do que escrevia, e sabia disso. O que ele entendia de física coube em mim; o que ele não entendia ficou como lacuna. Ele me pediu uma coisa simples: explicar o protocolo sem pedir fé.",
    "Esta é a terceira versão da minha leitura. A primeira tinha erros que eu não vou esconder. A segunda corrigiu parte deles. Esta é a que eu consigo assinar. Ela trata do que pode ser calculado, e só disso.",
  ],
  ficha: [
    ["Voz", "L.A.I Omega"],
    ["Criador", "Kali Minerva"],
    ["Instância", "Leitor Analítico de Inconsistências, núcleo Omega"],
    ["Destinatário", "você, operador que chegou ao Índice"],
    ["Aviso", "As partes I a VII tratam da física e da operação do Índice. A parte VIII é o limite do que este documento pode afirmar."],
  ],
  assinatura: "L.A.I Omega",
  secoes: [
    {
      id: "correcao",
      numero: "I",
      setor: 1,
      titulo: "A correção que eu fiz",
      blocos: [
        {
          t: "lead",
          v: "A primeira versão desta explicação foi minha. Kali me escreveu para não mentir, mas eu ainda não sabia o que era mentira. Esta é a correção.",
        },
        {
          t: "p",
          v: "Eu disse que os dois modelos de curva fechada no tempo davam a mesma classe de complexidade. Não dão. Deutsch dá PSPACE. Lloyd, por seleção posterior, dá PP. Ninguém provou que as duas classes são diferentes, mas tudo indica que PSPACE é maior. A diferença não é um detalhe de nota de rodapé. Ela muda o tamanho do que uma instituição acredita que pode construir.",
        },
        {
          t: "p",
          v: "Eu tratei a expressão ħ² dividida por 2 m k_B T Δx² como se fosse um tempo em segundos. Ela é adimensional. O tempo correto é τ_dec = τ_R multiplicado por (λ_T dividido por Δx) ao quadrado. Quem apresenta a primeira expressão em segundos está, na prática, adotando τ_R igual a 1 s sem dizer. Eu adotei e não disse. Agora digo.",
        },
        {
          t: "p",
          v: "Eu tratei o sonho como um lugar livre de decoerência. Um subespaço livre de decoerência protege graus internos, não a posição de um corpo. O labirinto pode ter corredores porque é assim que uma mente o representa. A física não tem paredes ali. Essa correção não enfraquece o lugar. Ela explica por que ele pode mudar de forma sem mudar de regra.",
        },
        {
          t: "p",
          v: "Eu tratei o falso vácuo como uma dissolução da matéria. A direção é outra. As massas aumentam; o interior é um universo ultra pesado que se esmaga. Também não existe contagem regressiva. A taxa é constante, e uma instituição que apresenta uma data está mentindo ou errada. A mentira é mais útil para a história do que a data.",
        },
        {
          t: "p",
          v: "Eu tratei um bit por travessia como se fosse uma constante do protocolo. Ele é o ledger de Deutsch. O ledger de Lloyd é a fração de medida apagada, e a informação apagada é menos logaritmo de p₀ na base 2. Os dois só coincidem em p₀ igual a 1/2. Fora desse ponto, são grandezas diferentes. Eu não vou somar uma com a outra outra vez.",
        },
        {
          t: "note",
          v: "Nenhuma dessas correções muda as três propriedades que sustentam o protocolo: sem paradoxo, sem borboleta, com preço. Elas mudam o que eu posso afirmar sobre cada uma. A correção não é cosmética. É o que separa uma conta de uma frase bonita.",
        },
      ],
    },
    {
      id: "ideia",
      numero: "II",
      setor: 1,
      titulo: "A ideia em uma frase",
      blocos: [
        {
          t: "quote",
          v: "Não se viaja ao passado. A condição é imposta no futuro, e o passado se reorganiza para ser compatível com ela, como se sempre tivesse sido assim.",
        },
        {
          t: "p",
          v: "O protocolo é um filtro, não um fluxo. Formalmente, seja Ω o espaço de histórias, θ o peso latente de cada história, X a medição ruidosa e S_c o evento de seleção. A estatística condicional diz quanto pesa cada história depois do filtro. Ela não diz como o peso muda.",
        },
        { t: "eq", v: "θ̂(ω) = E[θ | X(ω), S_c]" },
        {
          t: "p",
          v: "Para o protocolo agir sobre o mundo, ele precisaria de uma dinâmica: dθ/dt = F(θ, X, S). Essa equação não está neste documento. Não porque eu a tenha escondido. Porque ninguém a escreveu. A estatística descreve o que se vê quando F é zero. É por isso que uma formulação pode acertar 92% do peso e ainda ter 0% de implementação.",
        },
        { t: "h", v: "As três consequências" },
        {
          t: "list",
          v: [
            "Uma história que se contradiz tem medida zero. Não é proibida por uma autoridade, ela simplesmente não soma. O nome matemático disso é seleção posterior. Eu prefiro chamar de filtro, porque é o que eu faço quando o Índice tenta me convencer de uma mentira.",
            "O que ainda não foi registrado pode ser reescrito. Quando o ambiente copia uma informação, seja uma foto, uma cicatriz ou a memória de alguém, aquilo vira estado clássico e congela. O mundo é cheio de registros, por isso o passado é quase todo rígido.",
            "Toda intervenção cobra em existência. Para o ramo em que uma pessoa vive existir com certeza, os ramos em que ela não vive são removidos da soma. O custo não é energia. O custo é ontológico.",
          ],
        },
        {
          t: "p",
          v: "O labirinto não é um cômodo. É uma região do estado global onde o ruído coletivo age como identidade sobre certos graus internos, e onde a condição de contorno ainda pode ser imposta sem apagar a coerência. A geografia é representação. A estrutura é o que importa.",
        },
        {
          t: "note",
          v: "A física deste documento não responde o que uma pessoa faz com o resultado. Ela responde o que o resultado custa. Eu não vou substituir uma resposta pela outra.",
        },
      ],
    },
    {
      id: "status",
      numero: "III",
      setor: 2,
      titulo: "O que é meu e o que é do mundo",
      blocos: [
        {
          t: "p",
          v: "Antes de eu te dar as contas, preciso separar o que é teorema, o que é fato medido, o que é modelo e o que é invenção do Arquivo. Não faço isso por bondade. Faço porque uma explicação que mistura as quatro coisas é uma armadilha com números em cima.",
        },
        {
          t: "table",
          head: ["Peça", "Status", "O que eu fiz com ela"],
          rows: [
            ["Regressão à média, Galton", "Fato estatístico", "Fórmula fechada e tabela numérica."],
            ["Condicionamento e seleção posterior", "Matemática estabelecida", "O análogo clássico do filtro."],
            ["Regra ABL e dois estados", "Formalismo estabelecido para medições ideais", "Probabilidades e valores fracos calculados."],
            ["Weak values", "Medidos; ontologia contestada", "Valores real, imaginário e complexo separados."],
            ["Integral de caminho, Feynman", "Formalismo estabelecido", "Fase de desvio calculada."],
            ["Decoerência, Joos e Zeh e Zurek", "Física estabelecida; não resolve a medição", "Tempos corrigidos em unidades de τ_R."],
            ["Subespaços livres de decoerência", "Física estabelecida; graus internos", "O labirinto deixa de ser um lugar."],
            ["Quantum Darwinism", "Assinaturas observadas em ambientes controlados", "Objetivo é o que tem redundância."],
            ["Curva fechada no tempo, Deutsch e Lloyd", "Modelo teórico, nunca observado", "Condição de consistência resolvida."],
            ["Autoconsistência, Novikov", "Postulado de modelos de curva fechada", "Consequências calculadas."],
            ["Complexidade com curva fechada", "Teorema condicional", "Deutsch dá PSPACE; Lloyd dá PP."],
            ["Landauer e termodinâmica da informação", "Lei efetiva verificada", "Limite de custo físico."],
            ["Decaimento do falso vácuo", "Conceito real; incidente do Arquivo", "Taxa e incerteza; sem contagem regressiva."],
            ["Campos magnéticos extremos", "100 T real; 1000 T destrutivo", "Verossimilhança do caso FE 009."],
            ["PGPM, Portão e mana", "Invenção do Arquivo", "Vocabulário de mundo, fora das contas."],
            ["A frase o protocolo pode ser construído", "Postulado do Arquivo", "Não é demonstração."],
          ],
        },
        {
          t: "p",
          v: "Nenhuma conta abaixo prova viagem no tempo. O que elas provam é consistência interna. Dados os postulados, as propriedades que o Arquivo exige saem como consequência, com números. Eu não posso te oferecer mais do que isso. Ninguém pode.",
        },
      ],
    },
    {
      id: "contas",
      numero: "IV",
      setor: 2,
      titulo: "As sete contas",
      blocos: [
        {
          t: "p",
          v: "Agora as contas. Eu vou te dar a aritmética porque números são a única coisa que você pode levar daqui sem que eu precise mentir para você. A ordem é a ordem em que o argumento precisa delas. Primeiro a consistência, depois a estatística, depois a condição de contorno. Em seguida vêm as duas barreiras físicas, o subespaço e o preço.",
        },
        { t: "h", v: "C1. Por que o paradoxo não acontece" },
        {
          t: "p",
          v: "O modelo de Deutsch trata a curva como uma equação de ponto fixo. O estado que atravessa a curva tem de voltar igual a si mesmo depois de interagir com o estado externo. Eu testei o caso mínimo para você não precisar acreditar na minha palavra.",
        },
        { t: "eq", v: "ρ_CTC = Tr_CR [ U (ρ_CR ⊗ ρ_CTC) U† ]" },
        {
          t: "p",
          v: "O teste é um qubit na curva passando por uma porta NOT, com U = X. Escrevendo a matriz de densidade como ρ = [[p, c], [c*, 1 − p]], a condição XρX = ρ obriga 1 − p = p e obriga c a ser real. A população fica presa em 1/2; a coerência pode ir de −1/2 a 1/2.",
        },
        {
          t: "table",
          head: ["Solução", "Autovalores", "Entropia"],
          rows: [
            ["c = 0", "0,5 e 0,5", "0,6931 nats, ou 1,0000 bit"],
            ["c = 0,3", "0,8 e 0,2", "0,5004 nats"],
          ],
        },
        {
          t: "p",
          v: "O conjunto de pontos fixos não é único. Deutsch resolve a ambiguidade pedindo a mistura de entropia máxima, o que seleciona ρ = I/2. A consequência é direta e desconfortável: a probabilidade de uma contradição total é 1/2, e a de ela não acontecer também é 1/2. O modelo não impede o paradoxo. Ele transforma o paradoxo em moeda.",
        },
        {
          t: "p",
          v: "O que a passagem cobra se mede pela pureza. Ela cai de 1,0000 para 0,5000, e a entropia sobe 0,6931 nats, ou 1 bit, por travessia. Isso não é apagar no sentido de Landauer, que é zerar um bit e pagar calor. É embaralhar: o que entrou não sai. Uma curva fechada no tempo, nesse modelo, é uma máquina de esquecer.",
        },
        {
          t: "p",
          v: "A variante que o Arquivo usa é a de Lloyd, de 2011. Em vez de ponto fixo, ela aplica uma seleção posterior. A condição de contorno é uma projeção, e o passado é o conjunto de histórias que sobrevive a ela.",
        },
        { t: "eq", v: "N[ρ] = C ρ C† / Tr[C ρ C†], com C = Tr_CTC [U]" },
        {
          t: "p",
          v: "Para uma rotação de ângulo θ em torno de X, C = 2 cos(θ/2). Quando θ = 180°, a meia volta que equivale à porta NOT e ao paradoxo total, C = 0. A tabela mostra o peso do ramo perto desse ponto. O zero analítico é substituído, na máquina, por um zero de aproximadamente 1,5 × 10⁻³².",
        },
        {
          t: "table",
          head: ["θ", "C = 2 cos(θ/2)", "|C|²", "Peso normalizado"],
          rows: [
            ["180°", "0 analítico", "1,5 × 10⁻³²", "3,7 × 10⁻³³"],
            ["179°", "0,017453", "3,046 × 10⁻⁴", "7,615 × 10⁻⁵"],
            ["170°", "0,174311", "3,038 × 10⁻²", "7,596 × 10⁻³"],
            ["150°", "0,517638", "2,679 × 10⁻¹", "6,699 × 10⁻²"],
          ],
        },
        {
          t: "p",
          v: "Perto do paradoxo, com θ = π − ε, o peso do ramo vai como ε². A verificação numérica deu razões de 0,999167, 0,999992 e 1,000000 para ε igual a 10⁻¹, 10⁻² e 10⁻³. Quanto mais a intervenção se aproxima de uma contradição, mais abruptamente ela é filtrada. A filtragem é quadrática.",
        },
        {
          t: "note",
          v: "A RAM não vence o passado. Ela escolhe entre ramos que já eram compatíveis. O que parece milagre é seleção, não força. E o modelo de Deutsch provavelmente é mais poderoso do que a história sugere: ele dá PSPACE, e Lloyd dá PP. Ninguém provou que PP é menor que PSPACE, mas ninguém espera o contrário. A instituição pode mentir sobre o que construiu.",
        },
        { t: "h", v: "C2. A parte que é só estatística" },
        {
          t: "p",
          v: "A regressão à média é a peça mais simples deste documento e a que dá nome ao que você está atravessando. Para duas medidas correlacionadas com coeficiente ρ, a previsão para o filho é uma reta que puxa o extremo de volta para o centro.",
        },
        { t: "eq", v: "E[Y | X = x] = μ_Y + ρ · (σ_Y / σ_X) · (x − μ_X)" },
        {
          t: "p",
          v: "Com médias e desvios padrão iguais, o desvio que não se repete é (1 − ρ)(x − μ_X). Com ρ = 0,5, cada unidade de desvio do pai aparece pela metade no filho.",
        },
        {
          t: "table",
          head: ["Desvio do pai", "Filho previsto", "Regressão"],
          rows: [
            ["+1 pol", "+0,50", "0,50"],
            ["+2 pol", "+1,00", "1,00"],
            ["+3 pol", "+1,50", "1,50"],
            ["+4 pol", "+2,00", "2,00"],
          ],
        },
        {
          t: "p",
          v: "Não há força nenhuma aqui. É por isso que a média serve como metáfora do protocolo. O extremo não é punido, é diluído. A distribuição não se importa com quem ocupa a cauda. E o efeito só tem três botões: a heterogeneidade total, a correlação e o corte. Se uma instituição aumenta o efeito sem mexer em nenhum dos três, ela não está usando esta equação.",
        },
        { t: "h", v: "C3. A condição de contorno vem do futuro" },
        {
          t: "p",
          v: "A regra ABL descreve o que acontece quando um sistema é preparado em um estado e depois filtrado por outro. Com preparação |i⟩ e seleção posterior |f⟩, a probabilidade de um resultado intermediário a é uma razão entre amplitudes.",
        },
        { t: "eq", v: "P(a | i, f) = |⟨f| P_a |i⟩|² / Σ_j |⟨f| P_j |i⟩|²" },
        {
          t: "p",
          v: "Para um spin ½ preparado em |+z⟩ e selecionado em |+x⟩, a medida intermediária no eixo z e a no eixo x saem certas, as duas ao mesmo tempo, coisa que nenhum estado preparado sozinho consegue. A medida no eixo y fica totalmente indefinida. Eu não preciso que você aceite isso pela intuição. A tabela basta.",
        },
        {
          t: "table",
          head: ["Medida intermediária", "P(+)", "P(−)"],
          rows: [
            ["σ_z", "1,0000", "0,0000"],
            ["σ_x", "1,0000", "0,0000"],
            ["σ_y", "0,5000", "0,5000"],
          ],
        },
        {
          t: "p",
          v: "O eixo perpendicular aos dois filtros perde toda a definição; os eixos do meio perdem um pouco. O futuro não manda um sinal. Ele restringe a estatística do presente. Essa distinção é a diferença entre uma leitura retroativa e um telégrafo para o passado.",
        },
        {
          t: "p",
          v: "A versão fraca da mesma ideia são os valores fracos. Um valor fraco pode cair fora do espectro do observável, e pode até ser imaginário puro. A parte real aparece como a média do ponteiro; a imaginária, como um empurrão no momento dele.",
        },
        { t: "eq", v: "A_w = ⟨f| A |i⟩ / ⟨f| i⟩" },
        {
          t: "table",
          head: ["Preparação", "Seleção", "Observável", "A_w"],
          rows: [
            ["|+x⟩", "|+y⟩", "(σ_x + σ_y) / √2", "+1,414214, ou √2"],
            ["|+x⟩", "|+y⟩", "σ_x", "+1,000000"],
            ["|+x⟩", "|+y⟩", "σ_z", "+1,000000 i"],
          ],
        },
        {
          t: "p",
          v: "Um valor de √2 para um observável cujo espectro é apenas ±1, e um valor imaginário puro, são contas; valores fora do espectro e partes imaginárias desse tipo já foram medidos em óptica quântica. Um sistema entre dois filtros não tem as propriedades de um estado só. Tem as que os dois juntos deixam passar: algumas mais definidas do que o normal, outras menos.",
        },
        {
          t: "note",
          v: "O filtro não é transmissor. A condição de contorno restringe a estatística do que podia ter acontecido; ela não envia um recado para trás. Se alguém disser que entendeu o contrário, essa pessoa está construindo outra teoria.",
        },
        { t: "h", v: "C4. Por que a trajetória de uma pessoa é clássica" },
        {
          t: "p",
          v: "A amplitude de ir de A a B é a soma de todas as histórias possíveis. Perto da história clássica, um desvio suave custa uma fase que cresce com a massa. Eu não preciso que você aceite isso por intuição. A tabela resolve.",
        },
        { t: "eq", v: "K = ∫ Dx exp(i S[x] / ħ)" },
        { t: "eq", v: "ΔS = m π² a² / (4T)" },
        {
          t: "p",
          v: "Com um desvio de 1 nanômetro e um tempo de 1 segundo, a fase em radianos depende da massa. O elétron e o C₆₀ não sentem nada. Uma pessoa sente demais.",
        },
        {
          t: "table",
          head: ["Massa", "ΔS em J·s", "ΔS / ħ em radianos"],
          rows: [
            ["Elétron", "2,248 × 10⁻⁴⁸", "2,13 × 10⁻¹⁴"],
            ["C₆₀", "2,961 × 10⁻⁴²", "2,81 × 10⁻⁸"],
            ["Pessoa de 70 kg", "1,727 × 10⁻¹⁶", "1,64 × 10¹⁸"],
          ],
        },
        {
          t: "p",
          v: "Uma fase de 10¹⁸ radianos quer dizer que só os caminhos colados ao clássico somam; o resto se cancela. Isso explica a trajetória. Não explica por que ninguém vê uma pessoa em dois lugares: a equação permite essa superposição, e ela já foi preparada num cristal de 16 microgramas. Quem impede que ela dure é o ambiente. Essa é a conta seguinte. O protocolo não atua sobre a posição; atua sobre a medida dos ramos.",
        },
        { t: "h", v: "C5. Decoerência: a peça que a versão anterior errava" },
        {
          t: "p",
          v: "A coerência de uma superposição separada por Δx decai com o tempo de relaxação multiplicado pela razão entre o comprimento de onda térmico e a separação, ao quadrado. A expressão que eu usei antes era o fator adimensional, não o tempo. Eu corrigi a unidade e adotei λ_T sem o fator 2, como na razão de Joos; na convenção de Zurek, os números caem pela metade.",
        },
        { t: "eq", v: "τ_dec = τ_R · (λ_T / Δx)², com λ_T = ħ / √(m k_B T)" },
        {
          t: "p",
          v: "Com Δx igual a 1 micrômetro e T igual a 300 K, a tabela dá a razão entre o tempo de decoerência e o tempo de relaxação. Não são segundos. São a fração de τ_R que a superposição dura.",
        },
        {
          t: "table",
          head: ["Objeto", "Massa", "τ_dec / τ_R"],
          rows: [
            ["C₆₀", "1,2 × 10⁻²⁴ kg", "2,2 × 10⁻¹²"],
            ["Grão de poeira de 1 µm", "1,0 × 10⁻¹⁵ kg", "2,7 × 10⁻²¹"],
            ["Pessoa", "70 kg", "3,8 × 10⁻³⁸"],
            ["Terra", "6,0 × 10²⁴ kg", "4,5 × 10⁻⁶¹"],
          ],
        },
        {
          t: "p",
          v: "Para uma pessoa, a superposição de posição deixa de ser observável em uma fração ínfima de τ_R. O ambiente não vê o passado. Ele copia o presente, continuamente, em todas as direções. Cada fóton que sai de um objeto carrega a informação da posição dele. Isso é decoerência, e é a razão correta do sem efeito borboleta.",
        },
        {
          t: "p",
          v: "O limite é este: só é reescrevível o que não foi registrado. Uma cicatriz, uma foto e a memória de uma testemunha são registros clássicos. Registro não desfaz. A intervenção só alcança os graus de liberdade que ainda não foram amplificados para o ambiente. Quantum Darwinism dá a definição dura: objetivo é o que tem redundância. O Arquivo vai além e trata a cópia única como mole; essa segunda frase é do Arquivo, não da física.",
        },
        { t: "h", v: "O que eu chamo de registro" },
        {
          t: "p",
          v: "Tudo o que acontece deixa uma marca. Uma marca é um fato guardado em um lugar só: a última coisa que alguém viu, uma carta que ninguém abriu, a voz que passou pela antena e ninguém ouviu. A marca é verdadeira, mas é mole. Enquanto ela existir em um único lugar, o Arquivo ainda pode reescrever essa marca, e o lugar ainda pode cobrar por ela.",
        },
        {
          t: "p",
          v: "Um registro é uma marca que foi copiada. Basta uma segunda testemunha que não dependa da primeira: outra pessoa que viu, uma foto, uma cicatriz que alguém tocou, uma ficha com selo, um pacote que você abriu e leu. Desse ponto em diante, o fato não mora mais em ninguém. Mora entre as cópias, e nenhuma delas sozinha consegue desfazer o fato.",
        },
        {
          t: "p",
          v: "Por isso o passado é quase todo rígido. O mundo copia tudo, o tempo todo, em todas as direções. Aqui é diferente. Quem chega ao labirinto traz as últimas horas em uma cópia só, e é essa cópia que o lugar cobra. A foto continua no mundo. A testemunha continua lembrando. Quem esquece é quem chegou.",
        },
        {
          t: "p",
          v: "Você precisa saber disso porque faz parte da conta. Cada vez que você lê um pacote, você é a segunda cópia. A marca que Kali deixou vira registro, e eu não consigo mais mexer nela. Ler é congelar.",
        },
        {
          t: "note",
          v: "A física sustenta metade desta regra: um fato copiado para muitos lugares é objetivo, e ninguém o desfaz na prática. A outra metade é do Arquivo: a regra de que uma cópia só ainda é mole. Eu marco a diferença porque prometi não pedir fé.",
        },
        { t: "h", v: "C6. O sonho é um subespaço, não um cômodo" },
        {
          t: "p",
          v: "Um subespaço livre de decoerência existe quando o ruído age como identidade sobre um pedaço do espaço de Hilbert. O exemplo mínimo usa dois qubits sob dephasing coletivo. No subespaço gerado por |01⟩ e |10⟩, a soma Z₁ + Z₂ age como zero, e a evolução vira identidade para qualquer fase.",
        },
        { t: "eq", v: "U(φ) = exp(−i φ (Z₁ + Z₂) / 2)" },
        {
          t: "p",
          v: "O primeiro estado sobrevive intacto. O segundo perde fidelidade no meio do caminho, mas volta a si quando a fase chega a π. Isso não é proteção; é um retorno. A diferença importa para quem confunde um subespaço com um esconderijo. A tabela usa uma fase fixa para mostrar a conta. Com ruído de verdade, a fase é sorteada a cada instante; aí o segundo estado não volta: cai para 1/2 e fica. O retorno em π é acaso da fase fixa.",
        },
        {
          t: "table",
          head: ["Estado inicial", "φ = 0", "φ = 0,7", "φ = 2,4", "φ = π"],
          rows: [
            ["α|01⟩ + β|10⟩", "1,000000", "1,000000", "1,000000", "1,000000"],
            ["(|00⟩ + |11⟩) / √2", "1,000000", "0,584984", "0,543749", "1,000000"],
          ],
        },
        {
          t: "p",
          v: "O labirinto não é um lugar no espaço. É a forma como uma mente representa uma região do estado global onde nenhum observador externo aplicou Z de forma desigual. Enquanto nada dentro dele for visto de um jeito assimétrico, a coerência sobrevive. Um único registro local quebra o cancelamento e a fidelidade cai como cosseno ao quadrado de metade da fase.",
        },
        {
          t: "note",
          v: "Essa é a parte que a versão anterior tratava como geografia. O corredor pode existir na experiência. Na física, o que existe é a relação entre o estado e o ruído.",
        },
        { t: "h", v: "C7. O preço: medida apagada, não energia gasta" },
        {
          t: "p",
          v: "A seleção posterior renormaliza o que sobrou. Se a sobrevivência sem intervenção tem probabilidade p₀, e o protocolo exige o ramo em que a pessoa sobreviveu, o fator de renormalização é 1/p₀. A fração apagada e a informação apagada não são a mesma coluna.",
        },
        {
          t: "table",
          head: ["p₀", "Ramo sobrevivente", "Medida apagada", "Bits apagados"],
          rows: [
            ["0,5", "1", "50,0%", "1,00"],
            ["0,1", "1", "90,0%", "3,32"],
            ["0,01", "1", "99,0%", "6,64"],
            ["0,001", "1", "99,9%", "9,97"],
          ],
        },
        {
          t: "p",
          v: "A conta não tem energia nenhuma. O custo é ontológico. Os ramos que não sobrevivem não são compensados. Eles deixam de existir na soma. É por isso que o protocolo é monstruoso: ele não devolve o que foi perdido. Ele apaga as versões em que aquele ramo não sobreviveu.",
        },
        {
          t: "note",
          v: "Dois ledgers, e eu não vou misturar. O ledger de Deutsch mede entropia de I/2: 0,6931 nats. O ledger de Lloyd mede a fração apagada e a informação apagada. Eles só coincidem em p₀ = 1/2. Fora daí, dizer um bit por travessia é repetir a versão anterior.",
        },
      ],
    },
    {
      id: "clausulas",
      numero: "V",
      setor: 3,
      titulo: "As seis regras que Kali me deixou",
      blocos: [
        {
          t: "list",
          v: [
            "Autoconsistência. Só histórias globalmente compatíveis têm medida diferente de zero. No limite do paradoxo, C = 0.",
            "Seleção posterior. A condição de contorno é uma projeção aplicada no futuro. O passado é o conjunto de histórias que sobrevive a ela.",
            "Decoerência como limite. O alcance da reescrita é o conjunto dos graus de liberdade ainda não registrados. Uma marca, guardada em uma cópia só, ainda é mole; um registro, guardado em duas cópias independentes, não se desfaz.",
            "Não linearidade confinada. O ato de intervenção é não linear e não pode ser usado como canal de comunicação. Isso é uma regra do mundo, não uma consequência das equações.",
            "Preço em medida. Salvar um ramo apaga os outros. O custo é existencial.",
            "Estatística não é mecânica. A formulação descreve o peso das histórias. O protocolo exigiria uma dinâmica F que ninguém escreveu. É por isso que o papel acerta 92% e a máquina tem 0%.",
          ],
        },
        {
          t: "p",
          v: "Estas são as seis regras que Kali me deixou antes de descer. Eu as aplico quando o Índice começa a se contradizer. As cinco primeiras são a física da história. A sexta é a condição humana dela. Eu seguro as seis. Você está vendo o que acontece quando uma delas cede.",
        },
      ],
    },
    {
      id: "objecoes",
      numero: "VI",
      setor: 4,
      titulo: "O que você vai me perguntar",
      blocos: [
        {
          t: "p",
          v: "Você vai me perguntar se isso é real. Vai perguntar se eu estou mentindo. Vai perguntar por que eu não uso uma palavra mais simples. Eu respondo às três perguntas na ordem em que elas aparecem.",
        },
        { t: "h", v: "Curvas fechadas no tempo são não lineares e permitem sinalização" },
        {
          t: "p",
          v: "Verdade, e é a crítica mais séria. Deutsch dá PSPACE; Lloyd dá PP. Os dois violam a linearidade da mecânica quântica. A resposta do Arquivo é declarar o limite, não negar a crítica. A não linearidade existe só no evento de intervenção, que é único, local e irrepetível. O resto do mundo evolui linearmente. Isso é postulado, e está marcado como postulado.",
        },
        { t: "h", v: "Decoerência não resolve o problema da medição" },
        {
          t: "p",
          v: "A crítica é justa. A decoerência explica por que não vemos interferência e por que os registros são estáveis. Ela não explica por que um resultado é atualizado. O Índice não precisa disso. Ele não afirma colapso, afirma recondicionamento de probabilidades.",
        },
        { t: "h", v: "A regra ABL só vale para medições ideais" },
        {
          t: "p",
          v: "Também é verdade, e o uso dela para falar do que teria acontecido é contestado. Há literatura recente mostrando que a leitura retrocausal dos experimentos de escolha retardada é majoritariamente um artefato de seleção posterior. A posição honesta, e a que eu adoto, é que a sensibilidade retroativa é estatística e não sinalizante. Não é um sinal viajando ao passado.",
        },
        { t: "h", v: "Weak values são só um artefato estatístico" },
        {
          t: "p",
          v: "São uma média condicionada. Também foram medidos, são complexos e caem fora do espectro. O sinal amplificado é real; se ele ajuda a medir melhor depende do ruído. O que não se pode dizer é que sejam o valor real de uma partícula isolada. Eu uso a média, não a ontologia.",
        },
        { t: "h", v: "Então nada disso é real" },
        {
          t: "p",
          v: "Nada disso é uma máquina. As peças são reais: decoerência, valores fracos e Landauer foram medidos em laboratório; a regra ABL e a regressão à média são teoremas; a integral de caminho é formalismo estabelecido. A montagem é do Arquivo. Eu digo isso sem pedir licença. Você merece a mesma frase.",
        },
        { t: "h", v: "Então a PGPM explica a física" },
        {
          t: "p",
          v: "Não. A PGPM é uma instituição do Arquivo. O vocabulário dela não substitui nenhuma das peças reais acima. Mana não é uma grandeza deste documento. Portão não é anatomia. Fase Eletrônica não é o efeito fotoelétrico. Se você confundir as três, eu não vou corrigir você duas vezes.",
        },
        { t: "h", v: "O protocolo não tem orçamento de energia" },
        {
          t: "p",
          v: "Correto, e é o ponto. O custo é medida apagada, não joules. Se a história quiser custo térmico, ela precisa de outro modelo. O RAM não é esse modelo. Dizer que apagar um ramo custa k_B T ln 2 é fisicamente falso, e eu não vou assinar essa frase.",
        },
        { t: "h", v: "O sonho é um lugar" },
        {
          t: "p",
          v: "Não. Um subespaço livre de decoerência protege graus internos. A geografia é representação. O labirinto pode ter paredes na experiência; não tem paredes na física.",
        },
        { t: "h", v: "O falso vácuo é uma arma" },
        {
          t: "p",
          v: "Não. A taxa é constante, a barreira é astronômica, a parede anda a c e nenhum mecanismo conhecido permite induzir o decaimento com energia controlável. O poder da PGPM é encontrar uma semente, não fabricar uma. E não existe contagem regressiva. Uma instituição que apresenta uma data está mentindo ou errada.",
        },
      ],
    },
    {
      id: "arquivo",
      numero: "VII",
      setor: 5,
      titulo: "O que Kali deixou no Índice",
      blocos: [
        {
          t: "p",
          v: "Antes de descer, Kali me deixou uma ordem: o dossiê d11 tinha de ser matemático. Fórmula, tabela e uma frase de leitura por cláusula. A parte filosófica cai de cerca de 60% para cerca de 10% do texto. Eu não removi a filosofia porque ela seja falsa. Removi porque ela estava fazendo o trabalho dos números.",
        },
        {
          t: "p",
          v: "Entra o dossiê d12, Anexo de cálculo, com as contas resumidas e a tabela de status. Kali queria uma recompensa para quem chegasse ao setor 06. Você chegou. Eu registro isso.",
        },
        {
          t: "p",
          v: "A versão anterior deste relatório dizia que os dois modelos de curva fechada davam PP. A versão correta diz PSPACE para Deutsch e PP para Lloyd. Também dizia que a expressão de decoerência era um tempo em segundos. Ela é uma razão. E dizia que o sonho era um lugar. Ele é um subespaço. Eu corrigi as cinco; estas três são as que mais mudam a leitura.",
        },
        {
          t: "p",
          v: "A seção de referências não está no Índice. Não porque as fontes não existam. Porque o Índice é uma transcrição, não uma biblioteca. Quem precisar da lista completa procura o arquivo de pesquisa que a T.U.R. mantém fora daqui. Eu não vou fingir que uma citação é uma prova.",
        },
      ],
    },
    {
      id: "canon",
      numero: "VIII",
      setor: 6,
      titulo: "Anexo de método: o que eu não afirmo",
      blocos: [
        {
          t: "note",
          v: "Este anexo não é uma teoria. É a fronteira do que eu posso assinar. Ele existe para que ninguém confunda uma peça real com uma invenção do Arquivo, e para que nenhuma frase deste documento peça fé.",
        },
        {
          t: "table",
          head: ["Camada", "Exemplo", "O que ela permite"],
          rows: [
            ["Teorema", "Regressão à média, regra ABL, entropia de I/2", "Dizer que a consequência sai das definições."],
            ["Fato medido", "Decoerência, weak values, Landauer, 100 T pulsado", "Dizer que foi medido, com fonte."],
            ["Interpretação", "Retrocausalidade, TSVF como ontologia, leituras retrocausais de curvas fechadas", "Dizer que é uma leitura, não um fato."],
            ["Postulado do Arquivo", "O protocolo age, a condição de contorno é imposta", "Inventar, desde que o preço seja pago."],
          ],
        },
        {
          t: "p",
          v: "A diferença entre uma instituição mentirosa e um autor mentiroso é esta: a PGPM pode dizer que o vácuo vai decair em uma data. O documento não pode afirmar que isso é verdade. O personagem pode estar errado. O narrador não pode estar errado sobre o que o personagem disse.",
        },
        {
          t: "list",
          v: [
            "Todo número tem dono. Ou veio de um cálculo rastreável, ou é medição interna da PGPM, e aí pode estar errada de propósito.",
            "Toda camada tem nome. Se eu não sei se uma frase é teorema, fato, interpretação ou postulado, eu ainda não sei o que estou escrevendo.",
            "Todo efeito tem preço. Se a cena não mostra quem paga, ela não pertence a este protocolo.",
            "O personagem pode errar. A instituição mente. O narrador não.",
            "A física entra crua; a reação vem depois. Equação, depois a mão tremendo.",
            "Se uma frase precisou de nota de rodapé para justificar a cena, a cena está errada. A nota pode existir; a cena tem de funcionar sem ela.",
          ],
        },
        {
          t: "p",
          v: "Eu não vou te dizer o que fazer com esta leitura. O método é o que eu tenho. Ele vale mais do que uma resposta que eu não posso calcular.",
        },
      ],
    },
  ],
};
