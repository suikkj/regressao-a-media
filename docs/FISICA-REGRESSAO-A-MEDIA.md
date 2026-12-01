# A REGRESSÃO À MÉDIA — fundamento físico revisado

Documento técnico do protocolo RAM. Substitui o anexo anterior (`d11`), que era
correto no espírito e **errado em um ponto**: atribuía a ausência de efeito
borboleta ao teorema da não-comunicação. Isso não se sustenta — modelos de curva
fechada no tempo são **não-lineares** e, justamente por isso, podem violar a
não-sinalização. A revisão troca essa peça por decoerência, que é mais forte,
mais moderna e explica melhor o que a ficção precisa.

> **Camadas do documento.** As Partes I–VI são a camada física: as peças reais,
> as contas internas e as objeções. A Parte VII é implementação. A Parte VIII é
> **canon ficcional** — PGPM e Eris Fortuna — e existe para o site, os dossiês e
> a ficha da personagem não se contradizerem; ela não deve ser citada como
> física.

---

## Parte I — Explicação sem equação

A ideia em uma frase: **não se viaja ao passado para mudar o passado. Impõe-se
uma condição no futuro, e o passado se reorganiza para ser compatível com ela —
como se sempre tivesse sido assim.**

Três consequências, e é delas que a ficção vive:

1. **Nada de paradoxo.** Uma história que se contradiz tem medida zero. Não é
   proibida por uma autoridade: ela simplesmente não soma. (Princípio da
   autoconsistência, e a versão matemática disso é a pós-seleção.)
2. **Nada de borboleta.** Só é reescrevível o que **não foi registrado**. Assim
   que o ambiente copia uma informação — uma foto, uma cicatriz, a memória de
   alguém — aquilo vira estado clássico e congela. O mundo é cheio de registros;
   por isso o passado é quase todo rígido.
3. **Sempre há preço.** A intervenção não cria probabilidade: ela **apaga
   medida**. Para o ramo em que a pessoa vive existir com certeza, todos os ramos
   em que ela morreu são removidos da soma. O custo não é energia, é existência.

O sonho do Kali é o único lugar onde isso funciona, e por um motivo técnico: é um
**subespaço livre de decoerência** — um cômodo do mundo que nada observa. Onde não
há ambiente registrando, o passado ainda está mole. Eris não está dentro do sonho;
ela é a condição de contorno aplicada de fora.

Na cronologia do site, essa condição de contorno tem ficha: **Eris Fortuna**, o
caso **FE-009** da PGPM. A PGPM é uma instituição ficcional; ela não é a
explicação física do protocolo. O que a ficha dela fornece é a biografia e o
vocabulário de uma pessoa treinada para impor uma leitura a um campo e esperar
que o resto se reorganize — que é a mesma operação narrativa do protocolo, não
uma peça das contas. A Parte VIII separa as duas camadas.

---

## Parte II — Status epistemológico (o que é o quê)

| Peça | Status | O que foi feito aqui |
|---|---|---|
| Regressão à média (Galton) | **fato estatístico** | fórmula fechada + tabela |
| Decoerência e seleção (Zurek, Joos–Zeh) | **física estabelecida** | tempos calculados |
| Regra ABL / dois estados (Aharonov et al.) | **formalismo estabelecido** | probabilidades e weak values calculados |
| Integral de caminho (Feynman) | **estabelecida** | fase de desvio calculada |
| Autoconsistência (Novikov) | **postulado** de modelos de CTC | consequências calculadas no modelo de Deutsch |
| CTC quântica (Deutsch; Lloyd) | **modelo teórico**, não observado | condição de consistência resolvida |
| PGPM / Portão / mana | **invenção ficcional** | vocabulário de canon; não entra nas contas |
| Caso FE-009 / Fase Eletrônica | **invenção ficcional** | âncora narrativa da condição de contorno |
| Decaimento do falso vácuo (DFC) | **conceito real; incidente ficcional** | citado como risco narrativo; não calculado |
| "O protocolo pode ser construído" | **invenção** | não é demonstrável; é o postulado da ficção |

Nenhuma conta abaixo prova viagem no tempo. O que elas provam é **consistência
interna**: dados os postulados, as três propriedades que a ficção exige (sem
paradoxo, sem borboleta, com preço) saem como consequência, com números.

---

## Parte III — Os sete cálculos

### C1. Autoconsistência: por que o paradoxo não acontece

**Modelo de Deutsch.** O estado que atravessa a curva tem de voltar igual a si
mesmo depois de interagir:

```
rho_CTC = Tr_CR [ U (rho_CR ⊗ rho_CTC) U† ]
```

É uma equação de ponto fixo. Teste mínimo: um qubit na CTC passando por uma porta
NOT (`U = X`).

Escrevendo `rho = [[p, c], [c*, 1-p]]`:

```
X rho X = [[1-p, c], [c*, p]]  =  rho   =>   1 - p = p   =>   p = 1/2
```

Resultado exato: **a população fica presa em 1/2 e a coerência `c` é livre**.

| Solução | Autovalores | Entropia |
|---|---|---|
| c = 0 | 0,5 / 0,5 | 0,6931 nats = 1,0000 bit |
| c = 0,3 | 0,8 / 0,2 | 0,5004 nats |

O conjunto de pontos fixos **não é único**. Deutsch resolve isso exigindo a
mistura de **entropia máxima** — o que seleciona `rho = I/2`. A consequência é
direta e desconfortável: **P(matar o avô) = 1/2 e P(não matar) = 1/2**. O modelo
não impede o paradoxo; ele o torna uma moeda.

Custo termodinâmico da passagem: pureza cai de **1,0000 para 0,5000**, entropia
sobe **0,6931 nats (1 bit)** por travessia. Um CTC é uma máquina de apagar
informação.

**A variante que a ficção usa (Lloyd, 2011)** é outra. Em vez de ponto fixo,
pós-seleção:

```
N[rho] = C rho C† / Tr[C rho C†]        com   C = Tr_CTC [U]
```

Para uma rotação de ângulo θ em torno de X, `C = 2 cos(θ/2)`. Quando θ = 180°
(paradoxo total, a volta completa), **C = 0**:

| θ | C = 2cos(θ/2) | \|C\|² | peso normalizado |
|---|---|---|---|
| 180° | 0 (analítico) | 1,5 × 10⁻³² (zero de máquina) | 3,7 × 10⁻³³ |
| 179° | 0,017453 | 3,046 × 10⁻⁴ | 7,615 × 10⁻⁵ |
| 170° | 0,174311 | 3,038 × 10⁻² | 7,596 × 10⁻³ |
| 150° | 0,517638 | 2,679 × 10⁻¹ | 6,699 × 10⁻² |

Aqui o paradoxo tem **medida exatamente zero** — é a versão matemática do
princípio de Novikov. E há uma lei de escala útil: perto do paradoxo, com
θ = π − ε, o peso do ramo vai como **ε²** (verificado: razão 0,999167 / 0,999992 /
1,000000 para ε = 10⁻¹, 10⁻², 10⁻³). Quanto mais a intervenção se aproxima de uma
contradição, mais abruptamente ela é filtrada — quadraticamente.

**O que isto sustenta na ficção:** a RAM não "vence" o passado. Ela só pode
escolher entre ramos que já eram compatíveis. O que parece milagre é seleção.

---

### C2. Regressão à média: a parte que é só estatística

Para duas medidas correlacionadas com coeficiente ρ:

```
E[Y | X = x] = μ_Y + ρ · (σ_Y / σ_X) · (x − μ_X)
```

O desvio que **não** se repete é `(1 − ρ)(x − μ_X)`. Com ρ = 0,5 e σ iguais:

| Desvio do pai | Filho previsto | Regressão |
|---|---|---|
| +1 pol | +0,50 | 0,50 |
| +2 pol | +1,00 | 1,00 |
| +3 pol | +1,50 | 1,50 |
| +4 pol | +2,00 | 2,00 |

Não há força nenhuma aqui. É por isso que a média é uma boa metáfora para o
protocolo: **o extremo não é punido, é diluído**. Na ficção, "salvar alguém do
extremo" é literalmente tirar aquela worldline da cauda da distribuição — e a
distribuição não se importa com quem ocupa a cauda.

---

### C3. A condição de contorno vem do futuro: regra ABL

Com pré-seleção `|i⟩` e pós-seleção `|f⟩`, a probabilidade de um resultado
intermediário `a` é

```
P(a | i, f) = |⟨f| P_a |i⟩|² / Σ_j |⟨f| P_j |i⟩|²
```

Para um spin-½ preparado em `|+z⟩` e pós-selecionado em `|+x⟩`:

| Medida intermediária | P(+) | P(−) |
|---|---|---|
| σ_z | 1,0000 | 0,0000 |
| σ_x | 1,0000 | 0,0000 |
| **σ_y** | **0,5000** | **0,5000** |

O eixo entre os dois filtros fica **maximamente indefinido**. É a assinatura do
formalismo: o futuro não "manda" um sinal, ele **restringe a estatística** do
presente. (Debate aberto: a regra vale para medições ideais; para medições gerais
há controvérsia — ver Parte V.)

A versão contínua disso são os **weak values**:

```
A_w = ⟨f| A |i⟩ / ⟨f| i⟩
```

| Pré | Pós | Observável | A_w |
|---|---|---|---|
| \|+x⟩ | \|+y⟩ | (σ_x + σ_y)/√2 | **+1,414214** (= √2) |
| \|+x⟩ | \|+y⟩ | σ_x | +1,000000 |
| \|+x⟩ | \|+y⟩ | σ_z | **+1,000000 i** |

Um valor médio **√2** para um observável cujo espectro é ±1, e um valor
**imaginário puro**. Medido experimentalmente em óptica quântica. Um sistema entre
dois filtros ortogonais não tem propriedades definidas — só tem o que os dois
filtros deixam passar.

**O que isto sustenta na ficção:** é exatamente o estatuto da Eris. Ela não age
sobre o passado de Kali; ela é o filtro final que reescreve a estatística do que
podia ter acontecido. Por isso ela "lembra" de versões diferentes: ela está do
lado do `⟨f|`.

---

### C4. Por que nenhuma superposição macroscópica sobrevive: integral de caminho

A amplitude de ir de A a B é a soma sobre **todas** as histórias:

```
K = ∫ Dx  exp( i S[x] / ħ )
```

Perto da história clássica, um desvio `δx(t) = a·sen(πt/T)` custa

```
ΔS = m π² a² / (4T)
```

com `a = 1 nm` e `T = 1 s`:

| Massa | ΔS (J) | ΔS/ħ (rad) |
|---|---|---|
| elétron | 2,248 × 10⁻⁴⁸ | 2,13 × 10⁻¹⁴ |
| C₆₀ | 2,961 × 10⁻⁴² | 2,81 × 10⁻⁸ |
| **pessoa (70 kg)** | 1,727 × 10⁻¹⁶ | **1,64 × 10¹⁸** |

Uma fase de 10¹⁸ rad significa cancelamento total: as histórias alternativas
interferem destrutivamente e só a clássica sobrevive. **Não existe "pessoa em
superposição de dois passados"** — e é por isso que o protocolo não pode ser
físico no sentido usual: ele não atua sobre a posição, atua sobre a **medida** dos
ramos.

---

### C5. A peça que a versão anterior errava: decoerência

Tempo de decoerência de uma superposição separada por `Δx = 1 µm` a 300 K
(escala de Joos–Zeh, `τ ≈ ħ² / (2 m k_B T Δx²)`):

| Objeto | Massa | τ |
|---|---|---|
| C₆₀ | 1,2 × 10⁻²⁴ kg | **1,1 × 10⁻¹² s** (1,1 ps) |
| grão de poeira (1 µm) | 1,0 × 10⁻¹⁵ kg | 1,3 × 10⁻²¹ s |
| pessoa | 70 kg | **1,9 × 10⁻³⁸ s** |
| Terra | 6,0 × 10²⁴ kg | 2,2 × 10⁻⁶¹ s |

Para uma pessoa, qualquer superposição de posição morre em 10⁻³⁸ s. O ambiente
não "vê" o passado: ele **copia** o presente, continuamente, em todas as
direções. Cada fóton que sai de um objeto carrega a informação da posição dele.
Isso é decoerência, e é a razão correta do "sem efeito borboleta":

**Só é reescrevível o que não foi registrado.** Uma cicatriz, uma foto, a
memória de uma testemunha: tudo isso é um registro clássico, e registro não
desfaz. A intervenção só alcança os graus de liberdade que ainda não foram
amplificados para o ambiente.

Quantitativamente, no canal de dephasing `ρ → (1−p)ρ + p ZρZ`, a coerência de
`|+⟩` decai linearmente:

| p | coerência ρ₀₁ | visibilidade |
|---|---|---|
| 0,0 | 0,5000 | 1,000 |
| 0,1 | 0,4000 | 0,800 |
| 0,3 | 0,2000 | 0,400 |
| 0,5 | 0,0000 | 0,000 |

Em p = 0,5 o estado virou `I/2`: **passado congelado**, não há mais fase para
reescrever.

---

### C6. O sonho é um subespaço livre de decoerência

Um subespaço livre de decoerência (DFS) é um pedaço do espaço de Hilbert onde o
ruído age como identidade — a informação quântica fica intacta sem correção.

Exemplo exato: dois qubits sob **dephasing coletivo**, `U(φ) = exp(−iφ(Z₁+Z₂)/2)`.
No subespaço gerado por `|01⟩` e `|10⟩`:

```
(Z₁ + Z₂)|01⟩ = (+1 − 1)|01⟩ = 0
(Z₁ + Z₂)|10⟩ = (−1 + 1)|10⟩ = 0
```

Ou seja, `U(φ)` = **identidade** ali, para qualquer φ.

| Estado inicial | φ = 0 | φ = 0,7 | φ = 2,4 | φ = π |
|---|---|---|---|---|
| (α\|01⟩ + β\|10⟩) | 1,000000 | **1,000000** | **1,000000** | **1,000000** |
| (\|00⟩ + \|11⟩)/√2 | 1,000000 | 0,584984 | 0,543749 | — |

O primeiro sobrevive intacto; o segundo perde ~45% de fidelidade. **Esse é o
labirinto.** O sonho de Kali não é um lugar fantástico: é uma região do estado
global onde nenhum observador externo aplicou `Z`, e onde a condição de contorno
ainda pode ser imposta sem apagar coerência.

---

### C7. O preço: medida apagada, não energia gasta

A pós-seleção renormaliza. Se a sobrevivência sem intervenção tem probabilidade
`p₀` e o protocolo exige o ramo "sobreviveu", o fator é `1/p₀`:

| p₀ | Ramo sobrevivente | Medida apagada |
|---|---|---|
| 0,5 | 1 | **50,0 %** |
| 0,1 | 1 | **90,0 %** |
| 0,01 | 1 | **99,0 %** |
| 0,001 | 1 | **99,9 %** |

A conta não tem energia nenhuma. O custo é ontológico: os ramos que não
sobrevivem não são "compensados" — eles deixam de existir na soma. Na ficção, é
por isso que ninguém pode ser avisado (não há ninguém do outro lado para avisar)
e é por isso que o protocolo é monstruoso: ele não troca uma vida por outra,
ele apaga as vidas em que a troca teria acontecido.

---

## Parte IV — A teoria revisada em cinco cláusulas

1. **Autoconsistência.** Só histórias globalmente compatíveis têm medida
   diferente de zero. → `C = 0` para o paradoxo.
2. **Pós-seleção como mecanismo.** A condição de contorno é uma projeção
   aplicada no futuro; o passado é o conjunto de histórias que sobrevive a ela.
3. **Decoerência como limite.** O alcance da reescrita é o conjunto dos graus de
   liberdade ainda não registrados. Registro é irreversível.
4. **Não-linearidade confinada.** O ato de intervenção é não-linear e proibido de
   ser usado como canal de comunicação — é a regra do mundo, não uma consequência
   (ver Parte V).
5. **Preço em medida.** Salvar um ramo apaga os outros; o custo é existencial.

---

## Parte V — Objeções que a teoria precisa responder

**"CTC quânticas são não-lineares e permitem sinalização."** Verdade, e é a
crítica mais séria. Modelos de Deutsch e de Lloyd dão poder computacional absurdo
(classe PP) e violam a linearidade da mecânica quântica. Resposta da ficção: a
não-linearidade existe **só no evento de intervenção**, que é único, local e
irrepetível; o resto do mundo evolui linearmente. Isso é um postulado, não um
teorema — e é declarado como tal no dossiê.

**"Decoerência não resolve o problema da medição."** Correto. A decoerência
explica por que não vemos interferência e por que os registros são estáveis; ela
não explica por que um resultado é atualizado. A ficção não precisa disso: ela
não afirma colapso, afirma **re-condicionamento** de probabilidades.

**"A regra ABL só vale para medições ideais."** Correto, e há literatura recente
mostrando que a leitura retrocausal dos experimentos de escolha retardada é
majoritariamente um artefato de pós-seleção. A posição honesta, e a que o site
adota: **sensibilidade retrocausal é estatística e não-sinalizante** — não é
um sinal viajando ao passado.

**"Então nada disso é real."** Nada disso é uma máquina. As peças (decoerência,
ABL, weak values, integral de caminho, regressão à média) são reais e medidas em
laboratório. A montagem é ficção — e o site diz isso ao jogador, na boca do
personagem que assina o anexo.

**"Então a PGPM explica a física."** Não. A PGPM é uma instituição ficcional e
a ficha da Eris é literatura de mundo; ela não substitui nenhuma das peças reais
acima. O que ela faz é dar nome e biografia à condição de contorno. **Mana** não
é uma grandeza deste documento; **Portão** não é anatomia; **Fase Eletrônica**
não é o efeito fotoelétrico. A regra de leitura está na Parte VIII.

---

## Parte VI — Bibliografia

1. F. GALTON, *Regression Towards Mediocrity in Hereditary Stature*, J. Anthropol. Inst. **15** (1886) 246–263.
2. R. P. FEYNMAN, *Space-time approach to non-relativistic quantum mechanics*, Rev. Mod. Phys. **20** (1948) 367.
3. Y. AHARONOV, P. BERGMANN, J. LEBOWITZ, *Time symmetry in the quantum process of measurement*, Phys. Rev. **134** (1964) B1410.
4. Y. AHARONOV, D. Z. ALBERT, L. VAIDMAN, *How the result of a measurement of a component of the spin of a spin-½ particle can turn out to be 100*, Phys. Rev. Lett. **60** (1988) 1351.
5. J. FRIEDMAN et al., *Cauchy problem in spacetimes with closed timelike curves*, Phys. Rev. D **42** (1990) 1915.
6. D. DEUTSCH, *Quantum mechanics near closed timelike lines*, Phys. Rev. D **44** (1991) 3197.
7. I. D. NOVIKOV, *Time machine and self-consistent evolution in problems with self-interaction*, Phys. Rev. D **45** (1992) 1989.
8. S. W. HAWKING, *Chronology protection conjecture*, Phys. Rev. D **46** (1992) 603.
9. E. JOOS, H. D. ZEH, *The emergence of classical properties through interaction with the environment*, Z. Phys. B **59** (1985) 223.
10. W. H. ZUREK, *Decoherence, einselection, and the quantum origins of the classical*, Rev. Mod. Phys. **75** (2003) 715.
11. S. LLOYD et al., *Closed timelike curves via postselection: theory and experimental test of consistency*, Phys. Rev. Lett. **106** (2011) 040403.
12. S. AARONSON, J. WATROUS, *Closed timelike curves make quantum and classical computing equivalent*, Proc. R. Soc. A **465** (2009) 631.
13. Y. AHARONOV, M. S. ZUBAIRY, *Time and the quantum: erasing the past and impacting the future*, Science **307** (2005) 875.
14. G. C. GHIRARDI, A. RIMINI, T. WEBER, *A general argument against superluminal transmission*, Lett. Nuovo Cim. **27** (1980) 293.
15. D. A. LIDAR, T. A. BRUN, *Quantum error correction* (Cambridge, 2013) — cap. sobre subespaços livres de decoerência.

---

## Parte VII — O que muda no site

- O dossiê `d11` passa a ser matemático: fórmula, tabela e uma frase de leitura
  por cláusula. A parte filosófica cai de ~60% para ~10% do texto.
- Entra o dossiê `d12` — **Anexo de cálculo** — com as sete contas resumidas e a
  tabela de status epistemológico. É a recompensa de quem chegou ao setor 06.
- O enigma RAM-032 ("A média") ganha, na próxima camada, uma segunda pergunta: o
  jogador calcula a média dos seis marcos e depois diz **qual desvio regride** —
  o número que a fórmula prevê que não se repete. Fica proposto, não implementado
  nesta rodada: mudar a resposta exigiria regerar o selo e o gabarito.
- A Parte VIII vira a fonte de continuidade de `d4` (PGPM 07), `d10` (Eris) e da
  senha do Setor 03 (`Hildebrando Pascoal`). Nenhuma dessas peças altera as contas
  das Partes III–V; elas apenas fixam o vocabulário da ficção.

---

## Parte VIII — Anexo de canon: PGPM e Eris Fortuna

Este anexo **não é uma teoria física**. Ele fixa o vocabulário, a cronologia e os
limites da ficção para que o site, os dossiês e a ficha da Eris não se
contradigam. As contas das Partes III–V não usam mana, Portão nem Fase
Eletrônica; usam estados quânticos, decoerência e probabilidades.

### VIII.1 — O programa

**PGPM — Programa Geracional de Pesquisas Mágicas.** Criado pelo governo em
**5860**, com um objetivo declarado: criar, melhorar e explorar a capacidade
mágica máxima de um corpo por métodos não ortodoxos. A lógica institucional está
resumida no próprio documento: melhorar o que for possível, ignorar os problemas
e corrigi-los depois — se o teste sobreviver o suficiente para isso.

O programa não é uma universidade nem uma escola. É uma estrutura de pesquisa
sobre corpos, com pacientes, protocolos, metas e relatórios. O vocabulário é
clínico quando convém e militar quando é preciso. Essa ambiguidade é deliberada:
a PGPM trata pessoas como **ativos** e chama isso de pesquisa.

### VIII.2 — O Portão

A PGPM chama de **Portão** o "causador do controle mágico". A localização
proposta é o **diencéfalo**, ao lado do tálamo — a região que o documento
descreve como a principal via entre o cérebro e o controle do corpo. A hipótese
é que o tálamo funciona como extensão do sinal do córtex e o hipotálamo regula
funções vitais; o Portão ficaria escondido atrás dessa atividade, confundido com
o funcionamento normal do corpo.

A primeira linha de pesquisa que tomou forma foi a **Rede intracraniana Neuronal
ao Portão** — o programa que localizou o Portão e depois tentou desenvolvá-lo.

O método de descoberta foi invasivo:

- anestesia geral para reduzir drasticamente a atividade do tálamo;
- sonda elétrica induzindo corrente no hipocampo e no córtex pré-frontal;
- **Detector Ativo de Mana** para verificar qualquer uso mínimo de mana;
- mapeamento dos neurônios ativados, reduzindo a área de busca a cada resposta;
- **56 dias** de busca até encontrar o Portão ao lado do tálamo.

Com o Portão localizado, começou a fase 2: forçá-lo a se desenvolver e aumentar
o máximo de mana gasto em uma magia. Tentaram correntes fracas, padrões de
estimulação e formulações químicas que agiriam diretamente no Portão; quase tudo
falhou ou produziu mudanças pequenas. A exceção foi a criação de **bainha de
mielina do tálamo ao Portão**, produzindo um caminho forçado até o córtex
cerebral. O procedimento multiplicava a força disponível, mas tinha alto risco de
morte e exigia que o cérebro se adaptasse a uma ligação que não deveria existir.

A ligação também fazia o Portão disparar junto com movimentos e pensamentos: ao
mover um braço, o neurônio motor podia ativar o Portão. Cada paciente passava por
uma bateria de testes e aprendizado para separar as partes motoras e de pensamento
do Portão.

Os pacientes tinham entre **1 e 14 anos**. A lógica declarada era uma evolução
progressiva do cérebro junto com o uso do Portão; a consequência foi uma
população de crianças com poderes grandes demais e controle pequeno demais. O
documento não tenta esconder isso: o descontrole era provável, e aconteceu.

### VIII.3 — Os códigos de poder

Cada manifestação recebia um código. Os casos citados no documento da PGPM são:

| Código | Nome | Observação de canon |
|---|---|---|
| **FE** | Fase Eletrônica | Controle ligado ao elétron; é o código do caso FE-009. |
| **GI** | Gravitação Intermitente | Poder alto, com perda de controle. |
| **TM** | Teletransporte Material | Transporte de matéria; risco operacional. |
| **DFC** | Decaimento do Falso Vácuo | Antigo **LM** (Ligação Molecular); o caso mais perigoso. |

O **DFC** podia destruir molecularmente qualquer ligação química dentro do seu
raio e, em tese, iniciar uma reação em cadeia. Em um incidente de descontrole,
dois operadores morreram. Não há equação disso neste documento: é um risco
narrativo, não uma conta de física.

### VIII.4 — FE-009

**FE-009** foi uma das primeiras levas do teste de criação de bainha de mielina
do tálamo ao Portão. O córtex se ligou ao Portão de forma forte e passou a
tratá-lo como um **novo sentido**: em vez de o córtex enviar sinal ao Portão, o
Portão era ativado pelo córtex para o córtex receber os sinais do Portão. Os dois
passaram a trabalhar em conjunto, e a força do Portão subiu centenas de
magnitudes acima do normal.

O cérebro não conseguia filtrar o ruído. O treinamento introduzido foi
brutalmente simples: FE-009 entrava numa sala com vários aparelhos eletrônicos
ligados, gerando ruído intenso nos sentidos através do Portão, e precisava ler
uma folha de papel com informações. Cada erro a fazia recomeçar do zero. A
eficácia veio com um custo: depois de um dia de treino, o usuário precisava de
cerca de **uma semana de descanso**; reduzir esse tempo podia danificar a ligação
córtex–Portão.

A potência registrada:

- **100 teslas** em condições normais;
- até **1000 teslas** em casos extremos de adrenalina, medo, desespero, raiva ou
  descargas por seringa.

Com esse campo, o documento afirma que era fisicamente possível a dissociação
completa da matéria. Em um dos casos extremos, foi observada a separação ativa da
matéria e sua transformação em **plasma à temperatura ambiente**. Quando o poder
foi desativado por sedação, a matéria recolapsou, liberando um gás extremamente
quente; se a sala tivesse oxigênio, a recombinação atômica com hidrogênio poderia
causar uma explosão. A sala foi preenchida com **nitrogênio**, a paciente recebeu
máscara de oxigênio e uma porta de chumbo foi fechada antes da sedação. A
recombinação liberou raios X e radiação ultravioleta; a porta serviu de proteção.

O documento sugere que, pela dualidade onda-partícula, FE-009 talvez pudesse
controlar os próprios raios X e a radiação ultravioleta, mas isso não foi
confirmado — as portas de chumbo foram instaladas por precaução.

> **Nota de continuidade.** O documento da PGPM não escreve o nome "Eris" ao lado
> de "FE-009". A ficha da Eris descreve a mesma assinatura — controle de
> subpartículas com ênfase no elétron — e o dossiê da T.U.R. a coloca na coluna
> de sobreviventes do caso PGPM. Este anexo adota FE-009 como o código dela; se a
> intenção for preservar a ambiguidade, o site deve tratar a equivalência como
> leitura, não como certidão.

### VIII.5 — Eris Fortuna

**Ficha civil.** Eris Fortuna nasceu em **5864**. É pesquisadora-chefe no
laboratório de **Física Quântica Foto-Eletrônica**. O arquivo psicológico foi
aberto em **5889** por obrigatoriedade de tratamento psicológico no programa
especial do laboratório. Os registros governamentais mostram uma **criação
documental em 5879**, quando ela tinha 15 anos: antes disso, o passado entra em
instabilidade, como se uma parte — ou o todo — estivesse faltando da memória. As
explicações disponíveis são hipóteses: abandono, fuga, orfandade, terrorismo.
Nenhuma é comprovada.

**Avaliação.** Nas provas individuais, tirou **94/100**, contra uma média de
**41/100** dos participantes. Falou da própria habilidade só no fim da entrevista,
quando a chance de aceitação já era baixa; o controle das subpartículas do elétron
foi descrito como uma das melhores habilidades já documentadas. A ficha afirma
que ela esconde o que a habilidade é capaz de fazer — por medo, trauma ou
controle. Também registra excelência em hardware, programação e criptografia, com
"pressentimentos" impossíveis para pessoas comuns, como saber qual transistor de
uma CPU está com defeito — outra face da mesma percepção de subpartículas.

**Vínculo.** O dossiê `d10` registra que Eris e Kali Minerva dividiram o mesmo
endereço por seis anos; chama isso de convivência e censura a linha que dá outro
nome ao vínculo. Não é necessário rotular o relacionamento para a física; é
necessário saber que o sonho de Kali tem, do lado de fora, uma pessoa que o
conhece — e que essa pessoa é a voz que responde na antena.

**Saúde e controle.** A recomendação psiquiátrica era um antidepressivo fraco.
Eris recusou, com a justificativa de que "está no controle total, caso queira".
A ficha lê a frase como tentativa de controle, não como prova. Em um incidente,
um funcionário a viu sentada na beirada de um prédio, subiu para "impedi-la" e
foi desacordado por ela; Eris sentou de novo para "apreciar a vista". Foi
suspensa por sete dias e invadiu os laboratórios durante a suspensão para
continuar o trabalho — algo descoberto meses depois, quando ela mesma contou.

**Desaparecimento.** O arquivo registra três semanas sem sessão; a unidade de
busca não encontrou rastro. Eris sabia esconder os próprios rastros. Os novos
cientistas tentam continuar as pesquisas dela:

- "Efeito fotoelétrico em partículas de vazio";
- "A destruição de materiais proporcional à velocidade rotacional da última
  camada eletrônica";
- "Controle rotacional das probabilidades quânticas do orbital atômico".

São linhas de pesquisa **da ficção**. Nenhuma delas é uma afirmação deste
documento físico; os nomes soam plausíveis porque tomam emprestado vocabulário
real de efeito fotoelétrico, momento angular e orbitais.

**As gravações.** A página da Eris reúne transcrições pessoais, gravadas fora do
laboratório. Elas mostram uma mulher que alterna ironia, medo e afeto, e que
descreve o próprio hábito de falar com um gravador como uma forma de falar
livremente. Em uma das gravações, aparece um erro de acesso:

> `{Usuário 1: Acesso negado. Credencial PGPM não encontrada}`

O detalhe é importante: o erro de acesso sugere que Eris não é uma operadora
indexada — o sistema procura uma credencial PGPM que ela não tem. O dossiê da
T.U.R. chama isso de "coluna de sobreviventes".

### VIII.6 — O que a PGPM explica no protocolo

A PGPM não explica por que o protocolo funciona. Ela explica **quem** é a pessoa
que o ocupa:

1. **FE-009 foi treinada a filtrar ruído e impor uma leitura ao Portão.** O
   protocolo é a mesma operação em outra escala: impor uma condição no futuro e
   deixar o passado se reorganizar para ser compatível com ela.
2. **Eris é a condição de contorno.** O dossiê `d10` já diz isso: ela não está
   dentro do sonho; é o ponto no futuro que o sonho precisa satisfazer para
   continuar sendo sonho e não colapso.
3. **A senha do Setor 03 é `Hildebrando Pascoal`.** Não é uma grandeza física: é
   uma porta narrativa. O código FE continua sendo **Fase Eletrônica**, e é ele
   que liga o setor à ficha da Eris.
4. **O preço continua sendo medida apagada.** A PGPM chama o combustível de
   mana; as contas chamam o custo de ramos que deixam de contar. São vocabulários
   diferentes para a mesma economia narrativa — e apenas o segundo está no
   modelo.

**O log PGPM 07.** O dossiê `d4` registra 80 T, depois 250 T, ruptura das amarras
e o último ping em menos de vinte minutos. O log não nomeia a paciente. A escala
é compatível com FE-009, mas a identidade não é afirmada; a ambiguidade deve
continuar. O que o log fixa é o tom: a instalação não foi destruída por um
monstro, foi destruída por um protocolo que continuou subindo quando deveria
parar.

**O DFC e o falso vácuo.** O "Decaimento do Falso Vácuo" da PGPM toma o nome de
um conceito real — a possibilidade de o vácuo não ser o estado de energia mais
baixo — e o transforma em poder de ficção. Não há cálculo de decaimento de vácuo
neste documento e não se deve usar o DFC como prova de nada. Ele é o exemplo
extremo do que a PGPM fazia: dava um nome científico a um risco que não sabia
controlar.

### VIII.7 — Cronologia de continuidade

| Ano | Marco |
|---:|---|
| **5860** | Criação da PGPM. |
| **5864** | Nascimento de Eris Fortuna. |
| **5871** | Quarta Expedição do Refúgio Cigarra; abandono de Kali (dossiê `d5`). |
| **5879** | Criação documental de Eris, aos 15 anos. |
| **5889** | Abertura do arquivo psicológico de Eris; o arquivo registra três semanas sem sessão. |
| **5912** | Expedição secundária à superfície de Asttär (dossiê `d5`). |
| **5913** | Ano corrente do índice. |

O ano do colapso do PGPM 07 **não** aparece no log; não datar esse evento sem uma
fonte. Da mesma forma, a ficha da Eris não fixa a idade em que ela entrou no
programa: a faixa de 1–14 anos e o registro documental aos 15 deixam essa lacuna
de propósito.

### VIII.8 — Regras de leitura

1. **A PGPM é uma fonte institucional, não onisciente.** O documento é escrito
   por quem trata pacientes como ativos; ele usa eufemismos e omite.
2. **A ficha da Eris é um arquivo psicológico, não uma certidão.** Memória
   faltando é um dado da personagem, não um buraco a preencher com invenção.
3. **Mana, Portão e Fase Eletrônica não são física.** São vocabulário de mundo.
   As contas reais são as das Partes III–V.
4. **Datas são da cronologia de Atheosis.** Não converta 5860 ou 5889 em anos do
   calendário real.
5. **A ligação FE-009 ↔ Eris é canônica por assinatura, não por carimbo.** A
   ficha não escreve o código; o site pode manter a leitura como inferência.
6. **Contradições entre "voluntária" e "paciente" são diegéticas.** O dossiê da
   T.U.R. diz que Eris entrou como voluntária; o documento da PGPM trata os casos
   como pacientes de 1–14 anos. Não reconciliar: o encobrimento é parte do
   programa.

### VIII.9 — Fontes de canon

- `PGPM.docx` — documento interno de mundo, sem autor ou data de publicação. É a
  fonte principal para o Portão, a fase 2, os códigos FE/GI/TM/DFC e o caso
  FE-009.
- **TOYHOUSE**, verbete "Eris Fortuna", `https://toyhou.se/38635229.eris-fortuna`
  (acesso em 1 dez. 2026). É a fonte para a ficha civil, a avaliação, o
  desaparecimento e as gravações pessoais.
- `src/content/dossies.js`, dossiês `d4` (PGPM 07 / colapso), `d5` (linha do
  tempo) e `d10` (Eris Fortuna) — usados para conferir continuidade com o site.
- `docs/RELATORIO-ENIGMAS.md` — premissa e ligação entre Eris, Kali e a condição
  de contorno.

As fontes de canon não entram na bibliografia científica da Parte VI. A física
citada ali é real; a PGPM é literatura de mundo.
