# O Arquivo de Carlito — plano de implementação v2

> Documento de produção do jogo do Setor 04. Substitui o protótipo de
> `public/jogos/carlito/` por uma experiência em primeira pessoa com duração
> alvo de **4 a 6 horas**, dividida em seis capítulos/salas.
>
> Estado deste documento: planejamento + campanha vertical de seis salas.
> A meta de 4–6 h continua sendo a meta de produção; a versão atual entrega
> a espinha dorsal completa (hub + seis salas + cinco fechaduras + final),
> mas ainda precisa de mais salas de apoio, tarefas e playtest para atingir
> a duração alvo.

## 1. Visão

Carlito entra no Arquivo para recuperar seis registros que não existem mais.
Cada registro está guardado em uma sala que obedece a uma lógica própria —
livros que catalogam pessoas, um arquivo que reescreve memórias, uma capela
que cobra confissão, uma caldeira que mantém o prédio vivo. Entre uma sala e
outra, **Ele** anda.

O jogo não é uma coletânea de telas de puzzle. É um survival horror de
exploração em primeira pessoa, com:

- um lugar contínuo que o jogador aprende a ler;
- itens que mudam o que é possível fazer;
- uma criatura com presença, escuta, visão e rituais;
- puzzles ambientais que exigem observação, não adivinhação;
- som como informação (passos, batidas, respiração, portas);
- morte que ensina, não que pune com recarga longa.

### Pilares

1. **O prédio é o antagonista.** As salas não são cenários: são máquinas.
2. **Ele nunca é um inimigo de combate.** Fugir, esconder-se, esperar e
   aprender o padrão são as únicas respostas.
3. **Toda sala tem uma pergunta e uma consequência.** Não existe sala só de
   decoração.
4. **O som precede a imagem.** O jogador deve desconfiar antes de ver.
5. **Nada de asset de terceiros.** Os jogos baixados servem de referência de
   ritmo, interface e mecânicas; arte, texto e áudio são originais.

## 2. Duração e estrutura

Alvo: **4–6 horas** para uma primeira campanha, com exploração e leitura.
Cada capítulo tem 35–60 minutos e três atos: entrada, aprendizado, virada.

| Cap. | Sala | Pergunta central | Mecânica nova | Duração |
|---|---|---|---|---|
| 0 | Átrio | O que o Arquivo guarda? | movimentação, inventário, notas, portas | 10 min |
| 1 | Livraria | Quem foi apagado dos registros? | catalogação, cofre, chave, primeira caçada | 35–50 min |
| 2 | Enfermaria | O que o corpo lembra? | luz, espelhos, ritmo cardíaco, esconderijos | 40–55 min |
| 3 | Arquivo Morto | Quem assina os arquivos? | fichas, máquina de escrever, elevador, ruído | 45–60 min |
| 4 | Capela | O que se confessa quando não há perdão? | velas, sino, coro, confissão | 45–60 min |
| 5 | Caldeira | O que mantém o prédio acordado? | válvulas, vapor, energia, perseguição contínua | 45–60 min |
| 6 | Quarto de Carlito | De onde vem o Arquivo? | escolha final, loops, save/erasure | 30–45 min |

O Átrio funciona como hub: seis portas, mesa de mapas, caderno, rádio e
cofre de saves. O jogador pode voltar para salvar e reorganizar o inventário,
mas **Ele** aprende o caminho de volta.

## 3. Capítulo 1 — A Livraria (vertical slice)

### Fantasia

Carlito encontra uma biblioteca que catalogava pessoas antes de catalogar
livros. Seis volumes foram arrancados das estantes e espalhados pelo Átrio,
pela Manutenção e pelo Arquivo. A ficha de cada livro tem um carimbo. A ordem
dos autores revela a sequência do cofre. Dentro dele: uma chave enferrujada e
a primeira prova de que o Arquivo está reescrevendo o próprio passado.

### Fluxo

1. Átrio: leitura da carta de abertura e primeira nota.
2. Explorar Átrio, Manutenção e Arquivo; encontrar seis livros.
3. Livraria: organizar os seis volumes na estante.
4. Cofre: abrir com a sequência de carimbos; pegar a chave.
5. Ao sair da Livraria com a chave, **Ele** acorda.
6. Atravessar o Átrio até a porta de serviço; usar a chave; entrar na Enfermaria.
7. Se o jogador entrar em qualquer sala segura, a caçada pausa; ao sair,
   retoma. Ele não entra nas salas.

### Conteúdo do slice

- 3 mapas exploráveis: Átrio, Livraria, Manutenção, Arquivo.
- 6 livros com metadados, 4 notas de lore, 1 cofre, 1 porta trancada.
- 1 criatura com patrulha, escuta, visão, caçada, "NÃO SE MOVA" e morte.
- HUD, inventário, caderno, mapa, save local, menu, pausa, morte e fim de
  capítulo.
- Áudio procedural e som posicional da criatura.

## 4. Referências analisadas

### IMSCARED (GameMaker)

- 56 salas, 438 sprites, 609 objetos, 151 sons.
- A força não está no combate: está na **quebra de expectativa** (mensagens
  de sistema, painéis de código, corredores que mudam) e em uma criatura
  fragmentada, mostrada em pedaços.
- Mecânicas aproveitáveis: painel de código, chave física, salas de biblioteca,
  falsos erros, HUD mínimo, morte rápida.
- Não copiar sprites, textos ou áudio.

### Bad Parenting 1 — Mr. Red Face (Unity)

- Horror doméstico em episódios curtos: um espaço familiar, tarefas simples,
  uma figura que transforma a rotina em ameaça.
- Mecânicas aproveitáveis: objetos do cotidiano como interfaces, rotina que
  quebra, ameaça que aparece em espaços seguros, capítulos com Começo/virada.
- Não copiar modelos, texturas ou sons.

### Stigmatized Property / 事故物件 (Unity)

- Apartamento japonês, horror de baixa ação, ênfase em objetos, notas,
  repetição de espaço e sons domésticos.
- Mecânicas aproveitáveis: leitura de ambiente, portas e gavetas, loops de
  corredor, tensão por ausência, sustos ancorados em objetos.
- Não copiar cenas, modelos ou áudio.

## 5. Sistemas

### 5.1 Motor

- Canvas 2D com raycaster 640×360, upscale nearest-neighbor.
- Mapas em grade com texturas procedurais (parede, madeira, metal, arquivo,
  azulejo, estante).
- Portas como pontos interativos; transição de cena com spawn.
- Piso/teto projetados, sprites vetoriais, buffer de profundidade.
- Vinheta, grão, scanlines, aberração cromática leve em eventos.
- 60 fps alvo; fallback de resolução em máquinas lentas.

### 5.2 Estado e save

- `localStorage["ram.carlito.v2"]`.
- Save automático em: entrada/saída de sala, item, nota, puzzle, checkpoint.
- Novo jogo / continuar; apagar progresso no menu.
- O save guarda cena, posição, inventário, flags, livros, estante, cofre,
  porta e estado da criatura (não a posição exata durante a caçada).

### 5.3 Interação

- `E` examina/usa o ponto mais próximo dentro de 1,8 tiles e à frente.
- Prioridade: item > porta > puzzle > nota > decoração.
- Prompt contextual no centro inferior.
- Inventário (`I`) com seleção e uso; itens de chave abrem portas
  automaticamente.
- Caderno (`J`) com notas, objetivos e pistas já encontradas.
- Mapa (`M`) parcial, desenhado a partir do que foi visitado.

### 5.4 Criatura

Estados:

1. **Ausente** — antes do gatilho.
2. **Patrulha** — escolhe pontos, anda devagar, reage a ruído.
3. **Escuta** — para, inclina a cabeça; o jogador deve ficar imóvel.
4. **Caçada** — BFS até a última posição conhecida; acelera se vê o jogador.
5. **Saciado** — perde o rastro, volta a patrulhar.

Regras:

- Visão em cone + linha de visão; escuta por passos (correr > andar) e
  interações.
- Salas do Arquivo são seguras; ele para na porta e espera.
- Se o jogador corre, a caçada dura mais; se anda, ele pode perder o rastro.
- Se ele chega a <0,7 tile, morte; se o jogador entra em sala segura, pausa.
- "NÃO SE MOVA": se ele vê o jogador de perto, congela por 2,6 s; mover
  durante o aviso aumenta a velocidade dele.
- Aparece em reflexos, vãos e no fim de corredores antes de entrar em caçada.

### 5.5 Áudio

- Web Audio API; tudo procedural ou gerado pelo projeto.
- Camadas: drone, vento, batimento, passos, ruído de sala, rádio, coro.
- Música: tema em menores, notas lentas e dissonantes; aumenta a densidade
  com a proximidade da criatura.
- Caçada: camada de cordas distorcidas + percussão + batimento; filtro e
  distorção por distância.
- O `caca.mp3` fornecido pelo autor é usado como som da criatura no protótipo.
- Sem dublagem de IA. Subtítulos para todas as falas.

### 5.6 Interface

- Menu, HUD, inventário, caderno, mapa, pausa, morte, fim de capítulo.
- Fonte monoespaçada para dados e serifada para ficção.
- Cores: tinta, papel, sangue, âmbar, verde de arquivo.
- Contraste alto; o horror não pode esconder a interface.

## 6. Arquitetura técnica

```
public/jogos/carlito-v2/
  index.html          entrada e camadas de UI
  estilo.css          tema, HUD, modais, responsivo
  conteudo.js         mapas, itens, notas, textos
  jogo.js             motor, estado, render, IA, interação, áudio
  audio/caca.mp3      som da criatura (fornecido pelo autor)
```

Separação interna de `jogo.js`:

1. constantes e utilidades;
2. áudio;
3. mapas e colisão;
4. save/estado;
5. texturas e raycast;
6. sprites e criatura;
7. interação/inventário/puzzles;
8. IA;
9. UI/eventos;
10. loop e boot.

O antigo `public/jogos/carlito/` permanece intacto como versão 1; o site passa
a apontar para `carlito-v2`.

## 7. Conteúdo implementado além do Capítulo 1

As seis salas já estão navegáveis e encadeadas por fechaduras de código:

- **Enfermaria:** quatro fichas, armário de prontuários, código `1974`; libera o Arquivo Morto.
- **Arquivo Morto:** fichas sem assinatura, máquina de escrever, código `5120`; libera a Capela.
- **Capela:** três velas, altar, código `347`; libera a Caldeira.
- **Caldeira:** três pressões, painel de válvulas, código `218`; libera o Quarto.
- **Quarto de Carlito:** caixa de fitas, código final `416325`; encerra a sessão.
- **Manutenção:** sala de apoio ligada à Livraria; guarda dois dos seis livros e a nota de serviço.

O que ainda falta para a meta de 4–6 h:

- mais salas de apoio e tarefas dentro de cada capítulo (hoje cada sala tem um puzzle principal);
- esconderijos, espelhos e rituais da criatura nos capítulos 2–6;
- trilha orquestrada em quatro camadas, com transições por proximidade;
- playtest externo e balanceamento de duração;
- opções de acessibilidade e remapeamento.

### Capítulo 2 — Enfermaria (base implementada)

- Fichas de pacientes, maca, espelho rachado e armário de prontuários.
- O código junta admissão e ala; a criatura continua restrita ao Átrio.

### Capítulo 3 — Arquivo Morto (base implementada)

- Máquina de escrever, ficha sem assinatura e fita com a sequência.
- O código é uma “assinatura”, não uma data.

### Capítulo 4 — Capela (base implementada)

- Três velas numeradas e altar; o código segue a ordem da confissão.

### Capítulo 5 — Caldeira (base implementada)

- Mostradores de pressão, painel de válvulas e notas de linha.

### Capítulo 6 — Quarto de Carlito (base implementada)

- Caixa de fitas, fotografias e o código herdado do cofre; final aberto.

## 8. Critérios de aceite

### Slice (Capítulo 1)

- [ ] O jogador atravessa Átrio, Livraria, Manutenção e Arquivo sem travar.
- [ ] Os seis livros podem ser encontrados em qualquer ordem.
- [ ] A estante só aceita a ordem correta e o cofre só abre depois dela.
- [ ] A chave abre a porta de serviço.
- [ ] A criatura não existe antes da chave; depois da chave, caça no Átrio.
- [ ] Entrar em uma sala segura pausa a caçada; sair retoma.
- [ ] Morrer reinicia no último checkpoint sem perder itens.
- [ ] Save e continuar preservam progresso.
- [ ] Nenhum áudio/imagem de jogo baixado é redistribuído.
- [ ] Desktop e mobile (390 px) sem overflow horizontal.

### Jogo completo

- [ ] 6 capítulos, 4–6 h de primeira campanha.
- [ ] 6 salas principais + 10–14 salas de apoio.
- [ ] 25–35 itens interagíveis, 20+ notas, 6 puzzles maiores.
- [ ] Criatura com pelo menos 5 estados e 3 tipos de aparição.
- [ ] Trilha original com 4 camadas dinâmicas.
- [ ] Teste de acessibilidade (contraste, legendas, remapeamento).
- [ ] Playtest externo de 3–5 pessoas.

## 9. Marcos

1. **M0 — Fundação:** motor, mapas, save, UI, áudio, build. *(neste slice)*
2. **M1 — Capítulo 1:** livraria, itens, cofre, caçada, final. *(neste slice)*
3. **M2 — Capítulo 2:** enfermaria, espelhos, esconderijos.
4. **M3 — Capítulo 3:** arquivo, máquina, elevador.
5. **M4 — Capítulo 4:** capela, confissão, coro.
6. **M5 — Capítulo 5:** caldeira, vapor, perseguição.
7. **M6 — Capítulo 6 + final:** quarto, escolha, créditos.
8. **M7 — Polimento:** performance, acessibilidade, playtest, deploy.

## 10. Riscos e decisões

- **4–6 h não se faz só com um mapa maior.** A duração vem de salas com
  identidade, puzzles que exigem voltar e uma criatura que muda as regras.
- **Não usar assets de IMSCARED/Bad Parenting/Stigmatized Property.** Eles
  são referência; qualquer semelhança deve ser de mecânica, não de arquivo.
- **O jogo precisa ser jogável em 640×360.** A direção de arte é silhueta,
  textura e som, não fotorrealismo.
- **O save é parte do horror.** O jogador deve confiar no checkpoint e
  desconfiar do que o Arquivo registra.
- **A primeira campanha não terá dublagem.** Legendas e som posicional são
  mais confiáveis e mais baratos.

## 11. Estado desta entrega

Implementado nesta entrega:

- novo motor modular em `public/jogos/carlito-v2/`;
- Átrio, Livraria, Enfermaria, Arquivo Morto, Capela, Caldeira e Quarto navegáveis;
- seis livros, cofre, chave, cinco fechaduras de código e final;
- criatura com patrulha/escuta/caçada e sala segura;
- HUD, inventário, caderno, mapa, pausa, morte e final;
- áudio procedural + `caca.mp3`; trilha do menu separada do jogo;
- save local com capítulo, códigos e progresso;
- build de produção e build aberto.

Ainda não implementado:

- profundidade de 4–6 h (mais salas de apoio, tarefas e rituais);
- trilha orquestrada completa e mais variações da criatura;
- playtest externo e balanceamento de duração;
- acessibilidade avançada (contraste, remapeamento, legendas de áudio).
