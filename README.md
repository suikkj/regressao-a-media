# REGRESSÃO A MEDIA

Terminal do **Projeto RAM** — ARG de RPG. O visitante entra num sistema restrito
da Diretoria de Continuidade (T.U.R.) operado por **K. Minerva**: primeiro uma
tela de reconstrução de índice com contagem regressiva, depois o terminal de
autenticação, depois um arquivo de **42 pacotes em 6 setores** que precisam ser
decifrados, um por um, com dificuldade crescente.

React 19 + Vite 6, sem backend, sem roteador. Bundle estático.

---

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/
npm run preview    # serve dist/ em http://localhost:4173
npm test           # 598 asserções sobre os 42 enigmas, os setores e o portão
```

### Laboratório local de minigames

Só existe no servidor de desenvolvimento:

```bash
npm run dev
# abra http://localhost:5173/?lab=1
```

As oito verificações aparecem em cards independentes; vencer ali não grava
progresso, não abre pista e não altera o arquivo. O laboratório não entra no
build de produção (`import.meta.env.DEV`).

### Build com todos os setores lacrados

Para revisar o estado em que nenhum setor foi liberado — inclusive o 01:

```bash
VITE_TRAVA_SETORES=1 npm run build -- --outDir dist-lacrado
npx vite preview --outDir dist-lacrado --port 4174
```

Abra `http://localhost:4174/?demo=1`: o atalho de inspeção cria a sessão e
mostra o arquivo direto. O rail fica com os seis setores em `×`, o setor 01
mostra `LACRADO` e todos os pacotes mostram `BLOQUEADO`. O build normal não
define `VITE_TRAVA_SETORES`; nesse caso, `?demo=1` não cria sessão nenhuma.

### Build local com todos os setores abertos

Para revisar a navegação com os seis setores liberados, sem cooldown:

```bash
VITE_ABRE_SETORES=1 npm run build -- --outDir dist-aberto
npx vite preview --outDir dist-aberto --port 4175
```

Abra `http://localhost:4175/?demo=1`. Os seis setores ficam abertos e qualquer
pacote pode ser aberto. Com `&completo=1` (só nesse build), os 42 pacotes entram
como resolvidos e o Setor 04 mostra o pós-setor: download do jogo e os seis
selos EO (`http://localhost:4175/?demo=1&completo=1`, depois clique no 04). Essa build é **só local**: a Vercel compila com
`npm run build` sem variável, então continua com o setor 01 aberto e os demais
exigindo os seis pacotes do anterior (12 no Setor 05); o Setor 05 abre num
instante global (commit + 8h) e também exige os seis EO; o Setor 06 espera 12h
depois do Setor 05 fechar 12/12.

> **Abra por `localhost` ou `https`, nunca por `file://`.**
> Login, selos e recompensas usam `crypto.subtle`, que só existe em contexto
> seguro. Duplo clique no `dist/index.html` cai em "TERMINAL SEM SUPORTE
> CRIPTOGRÁFICO".

### Testar sem esperar as 17h

```
http://localhost:5173/?t=2026-11-29T16:59:50-03:00   # 10s antes de abrir
http://localhost:5173/?t=2026-11-29T17:00:05-03:00   # já aberto
```

O override é um **offset** (o relógio continua andando) e só existe em `dev`:
`import.meta.env.DEV` vira `false` no build e o bloco é removido pelo
minificador. Verificado: `URLSearchParams` não aparece no `dist/`.

---

## Publicar na Vercel

1. Importe o repositório (privado) na Vercel. Preset **Vite**. Build `npm run build`, output `dist`.
2. **Nomeie o projeto `regressaoamedia`** — sem hífens. É o nome do projeto que
   define o subdomínio; com hífen a URL sai `regressao-a-media.vercel.app`.
3. Nada de variável de ambiente. O `vercel.json` já traz o rewrite SPA.

---

## O relógio

Instante absoluto, não data local do visitante:

```js
// src/lib/time.js
export const UNLOCK_AT = Date.parse("2026-11-29T17:00:00-03:00");
```

Abre às **17:00 BRT** para qualquer pessoa, em qualquer fuso. A tela de boot
mapeia as **24h anteriores** em porcentagem (0% às 17:00 do dia 27, 99,999% no
último segundo, 100% no instante) e, quando a janela abre **com a aba já
carregada**, roda a sequência final e entrega o login sozinha — sem recarregar.
Testado com 8 segundos de espera e uma única entrada de navegação no
`performance.getEntriesByType`.

Para mudar a data, troque a string. Para mudar o dia inteiro do ARG, é só isso.

---

## A cadeia de acesso forçado

O terminal oferece **oito ensaios** (tela "Acesso Forçado"), tanto na tela de
boot quanto na de login. Quem não tem o identificador nem a chave entra por
aqui: o primeiro ensaio nasce aberto, cada conclusão libera o seguinte **na
hora** (sem portão, sem cooldown) e o oitavo entrega a sessão. Nenhum ensaio
entrega a chave — o ensaio 01 recupera o **identificador**
(`server-projeto-ram`) como flavor; a entrada vem da cadeia inteira.

Com a cadeia completa, o login mostra **"acesso forçado concluído — entrar sem
credenciais"** e a sessão fica marcada (`f: 1`): o console exibe
`origem: acesso forçado` no bloco de sessão. Encerrar a sessão não apaga a
cadeia; o botão de entrada forçada continua ali.

### ENS-01 · Sintonia

O receptor varre **97–220 MHz**. A portadora é sorteada e **muda de lugar a
cada 3 segundos** — salta 3–10 MHz, refletindo nas bordas. O chiado é
propositalmente **sujo**: ruído largo, estalo e hum de rede, e continua alto em
cima da portadora; a voz chega baixa, filtrada e levemente distorcida, para não
ser inteligível de graça.

A estação **não para**: uma vez ligado o receptor, os oito pares são lidos em
sequência num **loop de 24 s**, e as vozes são disparadas mesmo fora de faixa —
sintonizar só **torna a voz audível** (o barramento de voz vai de 0 a 0,95).
Sair da faixa silencia, mas não reinicia nada. Em cada janela de 3 s a voz lê
**um par** (dígito + letra, **1 s** entre os dois), com **1,2 s** para
reencontrar o alvo; a captura é checada **0,4 s depois** de cada caractere
começar, para quem sintoniza no meio da leitura não perder o par de graça.

O par inteiro ouvido fica **preso no painel de captura**, em ordem — inclusive
atravessando voltas: quem perdeu o par 3 na primeira volta o recupera na
segunda, sem perder os pares 4–8 já capturados. Par com metade ouvida aparece
como `··`; par completo mostra a célula (ex. `5A`). Quando os oito estão
capturados, a estação sai do ar e o **grid 8×8** (linhas 1–8, colunas A–H) é
liberado para registrar a sequência. O dial ainda deriva um pouco.

O **canvas de ondas** mostra a portadora: fora de sintonia, onda curta e
agitada; em fase, onda larga e calma. A onda é só a bússola — quem entrega o
código é a voz, por cima do chiado.

O som é pré-renderizado: `public/voz/{0..9,a..h}.wav`, 18 amostras curtas
(mono, 24 kHz). O cliente só agenda buffers — nenhum modelo de TTS é baixado
por quem visita o site. As letras são sintetizadas pelo **nome** em português
(á, bê, cê…), não pela letra crua.

O painel tem **volume ajustável** (0–100%), aplicado depois do compressor para
não mexer no equilíbrio chiado/voz; o valor fica em `ram.sintonia.volume` e
volta no próximo carregamento.

### ENS-02 a ENS-08

| Ensaio | Mecânica |
|---|---|
| 02 Roteador | malha lógica **6×6**, um caminho que produz o bit exigido |
| 03 Repetição | quatro rodadas em grade fechada: **2×2/4 pulsos, 3×3/5, 4×4/6, 5×5/7**; janela de 11 s a 7 s |
| 04 Filtro | **alvo móvel**: a frase só fica nítida perto de um ajuste que orbita; sustente 3 s |
| 05 Sonar | **saída sempre visível**, paredes só aparecem quando a sonda bate; caminho garantido, 30 sondas |
| 06 Dedução | cofre de cinco discos, seis símbolos, sete tentativas |
| 07 Roteador II | malha lógica **16×16** com célula morta; construção por caminho sorteado, sem enumerar 155 milhões |
| 08 Sincronia | cada eixo fica travado por **6 s** e destrava sozinho; os quatro precisam estar travados na mesma janela |

O laboratório isolado (`ram-lab/`, fora do repositório) roda os oito ensaios
na porta **5181** sem tocar no build publicado.

```bash
python3.12 -m pip install edge-tts   # só para regerar
npm run vozes                        # precisa de ffmpeg no PATH
```

Os WAVs são versionados; regerar só é necessário se mudar a voz ou o ritmo.

Atalhos de desenvolvimento (eliminados no build):

```
http://localhost:5173/?t=2026-11-29T10:00:00-03:00   # 7h antes da janela
&codigo=5A4B8C3D5E5F1G2H                             # fixa os oito pares do ENS-01
&freq=103.7                                          # fixa a portadora inicial
&fixo=1                                              # congela a portadora (sem saltos)
&semderiva=1                                         # desliga a deriva do dial (E2E)
&tudo=1                                             # abre os seis setores
```

---

## Os 42 enigmas

Seis setores: os setores 01, 02, 03, 04 e 06 têm seis pacotes cada; o **Setor
05 tem doze** (RAM-501 a RAM-512, o diário da Goatbela). Dificuldade de 1 a 5
**não decrescente dentro do setor** (o teste automatizado garante). Cada setor
exige todos os pacotes do anterior. Os setores 01, 02 e 03 liberam o próximo na
hora; o Setor 05 abre num instante global (`ABERTURA_SETOR5_EM` = commit + 8h,
independente de quando o jogador fechou o 04 e os EO); o Setor 06 abre 12h
depois de o 05 fechar (12/12). O **Setor 05** também exige os seis selos EO do
pós-Setor 04.

| Setor | Tema | Nível | Mecânicas |
|---|---|---|---|
| 01 Mensagens perdidas | cartas apreendidas | 1–2 | Morse, áudio, ROT13, disco, hex, quebra-cabeça |
| 02 Fantasma do Profano | o outro lado do labirinto | 2–5 | Morse com camada, Brainfuck, pintura, Sintonia + hex, química, polyglot + EXIF |
| 03 Antigas Gravações, Novas Histórias | arquivo recuperado | 3–4 | timestamp + G1, áudio estéreo, OutGuess, morse invertido + Sintonia 6×6, sequência de 8 provas, BC412 |
| 04 Dados ausentes | fragmentos | 3–5 | Shamir 3 de 5 em arquivos antigos, cifra de livro + Vigenère, SSTV em L−R, média de 40 imagens, criptografia visual + glifos, protocolo por posição |
| 05 O Pesadelo de uma Sonhadora | diário da Goatbela | 1–5 | MIC de impressora, máquina de escrever, escrita logossilábica, cartão perfurado, fonte com cmap trocado, paleografia, Ogham, áudio XY, botânica, Moon, cilindro de caixa de música |
| 06 O que insiste em voltar | meta | 5 | cronologia, média, cruzamento, selo final de 6 chaves |

O Setor 04 foi trocado em dez/2026 (RAM-019 a 024, mesmos ids). Os arquivos
dos pacotes ficam em `public/arquivos/s4/`; gerador, gabarito e provas ficam em
`_gabarito/setor04/`, fora do build. Cada pacote tem um campo só. A ficha de
Aisha saiu do jogo; o dossiê `d3` continua no acervo. Na primeira visita depois
da troca, `migrarTrocaSetor4()` (em `progress.js`) apaga uma vez só o progresso
antigo de RAM-019 a 024 (resolvidos, pistas e respostas) e grava
`ram.troca.setor4.v1`; senha, espera, carimbo de setor e selos EO ficam.

O RAM-020 conta palavras nas recompensas de RAM-001, 004, 006, 009 e 012, e o
RAM-024 usa letras das respostas de RAM-001 a 008, 010, 012 e 020. Se mudar
algum desses textos ou respostas, rode de novo `_gabarito/setor04/gerar.py`.

O **RAM-036** fecha o jogo pedindo as seis chaves de setor — a chave do setor 02
é **Heraclião** (a resposta do RAM-009), não o antigo `5863`; a do setor 04 é
a resposta do novo RAM-022, não o antigo `7714`; e a do setor 05 é **A
Crisálida** (a resposta do RAM-511), não o antigo `marfim`. A dica 3 do RAM-036
cita os pacotes 001, 009, 015, 022, 511 e 031.

O Setor 05 foi trocado em dez/2026: os antigos RAM-025 a 030 saíram e entraram
os 12 pacotes RAM-501..512. Os arquivos ficam em `public/arquivos/s5/`, e o
gabarito/plano em `_gabarito/setor05/` e `_gabarito/PLANO-SETOR05-*.md`. Na
primeira visita depois da troca, `migrarTrocaSetor5()` (em `progress.js`) apaga
uma vez só o progresso antigo de RAM-025 a 030 e do RAM-036 (a chave 5 mudou),
limpa os carimbos `ram.setores.v1` dos setores 04 e 05 e grava
`ram.troca.setor5.v1`; senha, EO e os demais setores ficam.

O setor 03 exige a senha **`Carlito Pascoal`** antes de listar os pacotes.

Assim que o setor 03 fecha, o setor 04 exige uma segunda porta: a pergunta
**“Qual a última frase que a Oribela fala no vídeo dela?”**, com a resposta
**`Obrigada Carlito`**.

A senha aceita libera os seis pacotes na hora, sem espera. O Setor 04 não tem
portão de saída do 03 (`gateDoSetor(3) === 0`).

### Selos EO e Setor 05

Depois dos seis pacotes do Setor 04 aparece o download do jogo, com dois botões:
"Baixar para Windows" leva ao `DreamMaze_Setup.exe` (Windows 10/11, 64 bits, 299
MB, versão 1.6 assinada, instalador único por usuário com o certificado embutido) e "Baixar para Linux" ao `DreamMaze_Setup_Linux.sh`
(Linux x86_64, 322 MB, auto-extraível: `bash DreamMaze_Setup_Linux.sh`), ambos no
release v1.6 do repositório público `suikkj/DreamMazeCarlito`
(`releases/download/v1.6/...`; SHA-256 e notas ficam na página do release). O
endereço é por tag, não `latest`: o redirect de `releases/latest/download` fica
em cache e já serviu a versão anterior. `VITE_JOGO_DOWNLOAD_URL` /
`VITE_JOGO_DOWNLOAD_LINUX_URL` sobrepõem os endereços; `VITE_JOGO_DOWNLOAD_LABEL`
/ `VITE_JOGO_DOWNLOAD_LINUX_LABEL` os rótulos. Os seis selos
EO (enigmas do jogo) aparecem na hora, sem espera. O **Setor 05** só abre no
instante global `ABERTURA_SETOR5_EM` (commit + 8h; 2026-12-21 11:45 BRT),
independente de quanto tempo faz que o jogador fechou o 04 e os EO — e exige o
Setor 04 6/6 e os seis EO reconhecidos. O Setor 05 tem 12 pacotes e, ao fechar
12/12, o **Setor 06** espera 12h (`GATE_SETOR6_MS`) contadas do último pacote. O estado dos EO fica em `ram.eo.resolvidos.v1` e não altera
`ram.setores.v1`. Cada selo EO é conferido **individualmente** (botão
“conferir” no cartão): quando a resposta bate, o campo fica selado (travado e
“✓ selado”) e não aceita mais edição; o texto fica guardado em
`ram.eo.respostas.v1` só para reexibir. Resposta errada mostra “Selo recusado.”
e o campo continua editável.

### Relatório simplificado

Quando o primeiro capítulo do Relatório está liberado (Setor 01 concluído; ou na
build de inspeção),
aparece no topo do Relatório o botão **Simplificar** (`Relatorio.jsx`, classe
`.relatorio__simplificar`, `aria-pressed`). Ele troca a leitura pelo texto de
`src/content/relatorio-resumido.js` (vertido de `docs/RELATORIO-RESUMIDO.md`):
`intro` (Como ler este resumo), `mapa` (a tabela das fases), `fases` (6, uma
por setor; cada fase tem `subtitulo` e seus `capitulos` — I e II na 01, III e
IV na 02, V na 03, VI na 04, VII na 05, VIII na 06 — com blocos `p` de
**negrito** inline, `ol`, `list` e `table`) e `fecho` (Para guardar em dez
linhas; O que este Relatório não é, ambos do setor 06) e vira “Ver o relatório
completo”. Cada fase passa por `capituloLiberado`: fase de setor ainda lacrado
vira “Parte lacrada” com o setor que a abre, e as linhas do mapa dessa fase
mostram `lacrado` em Capítulos e O que o leitor encontra. O texto resumido
cumpre as mesmas regras do relatório principal (sem hífen nem travessão, sem as
palavras de desfecho).

### Cooldown entre setores

O sexto pacote de um setor carimba o instante em `ram.setores.v1`:

```js
{ v: 1, portoes: { "4": { concluidoEm: 1795…, gateMs: 108000000 } } }
```

O setor seguinte só abre quando o anterior está completo (6/6; 12/12 no Setor
05). Os setores 01, 02 e 03 não têm espera. O Setor 05 não usa carimbo por
jogador: abre em `ABERTURA_SETOR5_EM` (commit + 8h, fixo no código) para quem
tem o 04 completo e os seis EO. O Setor 06 usa `concluidoEm + gateMs`, com
`gateMs = GATE_SETOR6_MS` (12h) gravado no 12º pacote do 05.

```js
{ v: 1, portoes: { "5": { concluidoEm: 1795…, gateMs: 43200000 } } }
```

`src/lib/setores.js` guarda a aritmética pura (`ABERTURA_SETOR5_EM`,
`GATE_SETOR6_MS`, `pacotesDoSetor`, `gateDoSetor`, `restanteDePortao`);
`src/lib/progress.js` lê o estado e recalcula com a **regra atual**, não com o
`gateMs` gravado — mudar o cooldown no código vale inclusive para quem já tinha
concluído. O rail mostra o contador regressivo no lugar do `0/6` (ou `0/12`), e
o clique no setor lacrado devolve o tempo restante.

### Reset de progresso

`src/lib/reset.js` guarda uma **epoch** (`ram.epoch.v1`). Quando a epoch do
navegador não bate com a constante `EPOCH`, o app — antes do React montar —
apaga todas as chaves `ram.*` (sessão, pacotes, pistas, caderno, cadeia), limpa
o Cache Storage e regrava a epoch. Foi assim que o Setor 02 novo zerou todo
mundo e deslogou geral em 29/11/2026. Para forçar outro reset, troque `EPOCH`.

Cada pacote aberto tem **próximo** no topo (e um botão **próximo pacote** logo
abaixo da recompensa): o jogador segue RAM a RAM sem voltar ao índice do setor.
No último pacote do setor, o botão vira **próximo setor** quando o setor
seguinte já está liberado.

### Onde mexer

```
src/content/puzzles.js    os 42 pacotes: título, briefing, artefato, campos, pistas
src/content/dossies.js    os 8 documentos que tornam os enigmas solucionáveis
src/content/selos.js      GERADO — digests das respostas
src/content/rewards.js    GERADO — recompensas cifradas
_gabarito/answers.json    respostas em texto puro (não publicado)
_gabarito/rewards.json    recompensas em texto puro (não publicado)
_gabarito/SOLUCOES.md     GERADO — caminho de resolução de cada pacote
```

### Adicionar um enigma

1. Escreva o pacote em `src/content/puzzles.js` (sem `reward`).
2. Ponha a resposta em `_gabarito/answers.json`:

   ```json
   "RAM-037": ["resposta"]
   "RAM-038": [["a"], ["b"], ["2", "dois"]]
   ```

   A primeira forma é um campo com uma resposta; a segunda são três campos, cada
   um com seus sinônimos aceitos.
3. Ponha a recompensa em `_gabarito/rewards.json`.
4. Regenere:

   ```bash
   node tools/selos.mjs          # selos + recompensas cifradas
   node tools/gerar-gabarito.mjs
   npm test
   ```

O `npm test` falha se: faltar selo, o número de campos não bater, alguma
resposta aceita não validar, alguma recompensa não decifrar, algum artefato não
existir em `public/`, ou a dificuldade decrescer dentro de um setor.

### Por que as recompensas são cifradas

O bundle leva apenas `AES-GCM(ciphertext)`. A chave é
`SHA-256("RAM::REW::" + resposta normalizada)` — ou seja, **a própria solução**.
Quem resolveu decifra; quem abrir o DevTools procurando o gabarito encontra
bytes. Não é sigilo militar (quem chutar a resposta certa decifra, que é o
objetivo), mas impede que alguém faça `grep` no bundle e queime a escada inteira
em dois minutos.

### Por que as respostas são digests

O mesmo princípio: `SELOS["RAM-001"]` é uma lista de SHA-256, não a palavra. A
validação normaliza caixa, acento, espaço e pontuação antes de hashear, então
`CARTAS`, `cartas` e ` cartas ` abrem o mesmo pacote.

---

## Artefatos

`public/arquivos/` tem 15 arquivos **reais**, gerados por
`tools/gerar_arquivos.py`:

| Arquivo | O que esconde |
|---|---|
| `canal_09.wav` | "AISHA" desenhado no espectrograma (escala linear) |
| `pulso_07.wav` | morse "OTTO KALI" (ponto 75 ms, traço 225 ms, palavra 7 unidades) |
| `sequencia_13.wav` | DTMF 4-5-1-2 |
| `portadora.wav` | três tons: 1000 / 1313 / 1000 Hz |
| `registro_07.jpg` | EXIF com `UserComment = "chave de indexacao 5889"` |
| `captura_a.png` / `captura_b.png` | diferença de ±0,075 no texto (revela com níveis) |
| `foto_arquivo.png` | "PROFANIDADE" na LSB do canal vermelho, terminado em 0x00 |
| `qr_1..4.png` | QR `TUR://ARQUIVO/7714` cortado em quatro |
| `lacre.png` | PNG com ZIP colado depois do IEND (`MARFIM-09`) |

```bash
python3.12 tools/gerar_arquivos.py        # regera tudo
python3.12 tools/verificar_arquivos.py    # extrai de volta e prova que funciona
```

O verificador é obrigatório: ele refaz a STFT do WAV, lê o EXIF, extrai a LSB,
abre o ZIP de dentro do PNG, mede as frequências dos tons e remonta o QR
comparando pixel a pixel com o original. Se um enigma quebrar, é aqui que
aparece.

---

## Estrutura

```
src/
  App.jsx                 boot → login → arquivo
  content/
    ram.js                identidade do projeto, textos do boot e do login
    puzzles.js            42 pacotes
    dossies.js            8 documentos do acervo
    selos.js              digests (gerado)
    rewards.js            recompensas AES-GCM (gerado)
  lib/
    time.js               janela absoluta, progresso, relógio BRT
    auth.js               credenciais por digest, sessão
    progress.js           selos, progresso, liberação de setor, caderno
    reward.js             decifra a recompensa com a resposta
    decoders.js           base64, hex, binário, César, Atbash, ROT13, Morse,
                          A1Z26, Vigenère, Bacon, iniciais
  components/
    BootScreen / LoginScreen / Dossier / Countdown
    Archive.jsx           console: trilha de setores, cartões, telemetria
    PuzzleView.jsx        artefatos, campos, pistas, recompensa
    DossieView.jsx        leitor de documento
    Toolkit.jsx           decodificador in-site
  styles/global.css       o sistema visual inteiro
tools/                    geradores e testes (não vão para o dist)
_gabarito/                respostas, recompensas e soluções (não vão para o dist)
```

---

## Credenciais do terminal

| campo | valor |
|---|---|
| identificador | `Server-Projeto-RAM` |
| chave | `31eb31c9c973efc585c6e7eb55302024a527f5f2c124c23bcce3e7ad091a25cb` |

⚠️ Repositório privado. Não torne público sem trocar a chave.

O bundle não contém nem usuário nem senha: só `SHA-256("RAM::ID::…")` e
`SHA-256("RAM::KEY::…")` em `src/lib/auth.js`. Para trocar:

```bash
node -e "const c=require('crypto');console.log(c.createHash('sha256').update('RAM::KEY::'+process.argv[1].toLowerCase()).digest('hex'))" NOVA_CHAVE
```

---

## Limites, sem enfeite

O portão e os enigmas são **client-side**. Não há servidor, então:

- quem abrir o DevTools marca a sessão no `localStorage` e entra;
- trocar o relógio do computador abre a janela antes da hora;
- as respostas estão no cliente como **digest** e as recompensas como
  **ciphertext** — não em texto puro, mas um jogador disposto a escrever script
  resolve por força bruta (as respostas são palavras curtas);
- o caderno, o progresso e as pistas ficam no navegador de cada jogador.

Isso é o comportamento certo para um ARG: o produto é o ritual, não o sigilo.
Se um dia precisar de portão de verdade, o caminho é uma serverless
(`/api/login`) com `scrypt`/`argon2` e cookie — a interface não muda.

---

## Referências de design de enigma

A escada foi montada com o que se aprende estudando os ARGs longos:

- **Cicada 3301** — camadas independentes (César → OutGuess → livro-cifra →
  PGP → .onion), cada uma ensinando a ferramenta da seguinte.
- **Do Not Believe Her Lies** — grupos temáticos com níveis internos (5 níveis ×
  7 pecados, 4+ passos por enigma), não linear, com pistas escassas.
- **Prática de CTF** — EXIF, LSB, polyglot, esteganografia de áudio: técnicas
  padronizadas, cada uma com ferramenta pública.
- **Regra que guiou tudo**: o artefato nunca entrega a resposta, entrega o
  caminho. E todo enigma tem três pistas escalonadas, para ninguém ficar preso
  para sempre. Cada pista é liberada por uma verificação jogável — cabo cruzado,
  porta lógica, interferência, firewall, pilha de pacotes, CRC, handshake triplo
  ou compilador cego — então pedir pista custa uma partida curta, mas não exige
  sair do enigma.
