# Onde cada parte da teoria aparece

A teoria da Regressão à Média não é entregue de uma vez. Ela é **montada** pelo
jogador ao longo dos seis setores: cinco anotações de margem, uma por setor, mais
a síntese e o anexo de cálculo no fim. Cada anotação cabe dentro de um pacote que
o jogador já ia abrir por outro motivo — o conceito chega como leitura de apoio,
nunca como aula.

## Mapa

| Setor | Pacote | Documento | Parte da teoria | O jogador aprende | Prepara |
|---|---|---|---|---|---|
| 01 · Correspondência | RAM-005 | d13 — **A quinta aposta** | I · a estatística | Que extremo regride à média e não "compensa" | A fórmula que volta no RAM-032 |
| 02 · Registros civis | RAM-009 | d14 — **Duas datas para o mesmo dia** | II · a consistência | Que contradição tem medida zero e o arquivo não a guarda | Por que uma ficha desapareceu |
| 03 · Transcrições | RAM-016 | d15 — **Não corrija** | III · a condição de contorno | Que o futuro reduz possibilidades em vez de mandar recado | Entender a Eris |
| 04 · Dados ausentes | RAM-021 | d16 — **O que a foto registra** | IV · a decoerência | Que registro é irreversível e o alcance da reescrita é limitado | Por que a foto é prova e o sonho não |
| 05 · Arquivo morto | RAM-026 | d17 — **Qual das duas sobrevive** | V · a pós-seleção e o preço | Que sobreviver custa a medida dos outros ramos | O peso moral do setor 06 |
| 06 · O que insiste em voltar | RAM-032 | d11 — **Regressão à média** (síntese) | as cinco reunidas | O mecanismo completo, com as contas | O último selo |
| 06 · O que insiste em voltar | RAM-036 | d12 — **Anexo de cálculo** | as sete contas | O número de cada cláusula | Nada — é recompensa |

## Por que nessa ordem

**I antes de tudo (setor 01).** O primeiro contato com a teoria tem de ser um
**erro humano**, não uma equação. Otto era viciado em apostas e escrevia ao filho
de oito anos: "perdi quatro seguidas, a quinta é minha". É a falácia do apostador
— e é exatamente a regressão à média vista de cabeça para baixo. O jogador lê uma
carta triste e sai sabendo a fórmula sem ter percebido que estudou. Se a teoria
começasse pela equação, o setor 01 (o mais fácil, o do iniciante) viraria um
portão de física.

**II no setor 02 (consistência).** O setor já é sobre fichas, datas e contagens —
terreno natural para "duas versões não cabem juntas". Aqui entra a ideia mais
estranha do protocolo sem nenhuma matemática pesada: o índice não escolhe a
versão mais provável, ele apaga a que não fecha. É também a primeira vez que o
jogador vê o preço, ainda disfarçado de burocracia.

**III no setor 03 (condição de contorno).** O setor é de áudio, e a voz é da
Eris. É a única hora em que o conceito pode chegar **pela boca da personagem** em
vez de por documento: "se eu disser algo que ainda não aconteceu, não corrija".
O dossiê só explica o que ela quis dizer. A regra ABL aparece com os três números
(1,0000 / 1,0000 / 0,5000) e nenhuma derivação — o suficiente para o jogador
entender que o eixo do meio é indefinido.

**IV no setor 04 (decoerência).** O pacote já é um par de capturas com diferença
de 40 níveis por pixel. O jogador está literalmente olhando um registro no
instante em que lê que registro é irreversível. A tabela dos tempos de decoerência
(1,1 ps para o C₆₀, 10⁻³⁸ s para uma pessoa) chega como martelo: é aqui que a
teoria explica por que a RAM não conserta o mundo.

**V no setor 05 (o preço).** Depois de quatro anotações técnicas, a quinta é
moral. O setor se chama Arquivo Morto e o pacote é um lacre rompido — o lugar
certo para dizer que sobreviver custa a medida dos outros ramos. Sem essa
anotação, o final seria um truque; com ela, é uma dívida.

**Síntese no setor 06.** O dossiê d11 não ensina nada novo: ele **reúne** as
cinco anotações na ordem em que foram lidas e mostra as contas que cada uma
escondia. O jogador que leu as margens reconhece tudo; o que pulou, se perde.
É a recompensa de ter lido.

**Anexo no RAM-036.** As sete contas sem prosa, para quem quer conferir. Fica no
último selo porque é o único ponto em que o jogador já tem todas as peças.

## Dependências entre as anotações

```
I  estatística ──────────────► fórmula usada no RAM-032
II consistência ─────────────► explica a ficha que sumiu (setor 02)
III condição de contorno ────► explica a Eris (setor 03 em diante)
IV decoerência ──────────────► explica por que a foto vale e o sonho não
V  preço ────────────────────► dá peso ao desfecho
        └───────────────► d11 (síntese) ──► d12 (contas)
```

Nenhuma anotação depende da seguinte. O jogador pode ler I e não entender III —
e é assim que deve ser: cada uma é autossuficiente e só ganha sentido completo na
síntese.

## O que está implementado

- As cinco anotações existem como dossiês (`d13` a `d17`), com o código
  `PROTOCOLO RAM / FUNDAMENTO · I…V` visível no cabeçalho, para o jogador saber
  que há uma sequência.
- Cada uma está ligada ao pacote do seu setor como artefato de leitura: o botão
  aparece dentro do pacote, ao lado do artefato que o enigma já usava.
- A síntese (`d11`) foi reetiquetada como `· SÍNTESE` e abre no RAM-032, o enigma
  da média.
- O anexo (`d12`) abre no RAM-036.
- O total subiu de 9 para 17 dossiês; 326 testes continuam passando e o build não
  mudou de tamanho relevante.

## O que fica proposto (camada 2)

Transformar cada anotação em **etapa obrigatória**, não leitura opcional:

1. **I** — o RAM-032 passa a pedir, além da média, o desvio que regride.
2. **II** — um pacote do setor 02 mostra duas datas e exige que o jogador diga
   qual delas o índice manteve; acertar exige ter lido a anotação.
3. **III** — a transcrição do canal 13 ganha uma frase que só faz sentido depois
   do dossiê; ela é a pista de um pacote do setor 04.
4. **IV** — o diff das capturas passa a exigir que o jogador escolha **qual**
   captura é a registrada (a que tem EXIF completo) antes de contar os moradores.
5. **V** — o último selo ganha uma sexta pergunta de consequência: quantos ramos
   foram descartados para aquele desfecho existir.

Nada disso muda resposta existente sem regerar selo e gabarito, por isso está
separado do que já está no ar.
