# O Labirinto de Carlito — protótipo do Setor 04

Jogo curto em primeira pessoa, feito para o pacote **RAM-019…RAM-024**. É uma
peça companheira do arquivo: o jogador entra no labirinto, encontra seis salas
de prova e leva as respostas de volta para os pacotes do Setor 04.

## Onde fica

- Jogo: `public/jogos/carlito/`
- Entrada no site: `src/components/Labirinto.jsx`
- Botão do setor: `src/components/Archive.jsx` (Setor 04, depois que o setor
  está liberado)
- Persistência do jogo: `localStorage["ram.carlito.v1"]` (provas já
  registradas e contagem de mortes)

O jogo **não** grava os pacotes do site. Ele entrega as seis respostas; o
jogador volta ao arquivo e digita cada uma no campo correspondente. A cadeia
do Setor 04 continua sendo a do `progress.js`.

## Rodar

```bash
npm run dev
# abrir http://localhost:5173/jogos/carlito/
```

Ou, no build de produção:

```bash
npm run build
npx vite preview --outDir dist --port 4177 --host 127.0.0.1
# http://127.0.0.1:4177/jogos/carlito/
```

Para testar a entrada pelo site sem esperar o cooldown, use o build aberto:

```bash
VITE_ABRE_SETORES=1 npm run build -- --outDir dist-aberto
npx vite preview --outDir dist-aberto --port 4178 --host 127.0.0.1
# http://127.0.0.1:4178/?demo=1 → Setor 04 → ABRIR O LABIRINTO
```

## Controles

| Ação | Teclado | Toque |
| --- | --- | --- |
| Andar | WASD / setas | direcional na parte inferior |
| Olhar | mouse (pointer lock) | botões ↺ / ↻ |
| Lanterna | F | botão LUZ |
| Examinar | E / Espaço | botão E |
| Mapa | M | MAPA no HUD |
| Sair | Esc | botão × do modal |

O áudio começa no botão **ENTRAR NO LABIRINTO** (política de autoplay dos
navegadores). A trilha usa o player do YouTube; se o navegador bloquear o
autoplay, o HUD mostra **MÚSICA: TOQUE** e o botão MÚSICA libera o áudio.

## O que está implementado

- Raycaster em Canvas 2D, 480×300, mesma proporção 4:3 usada como referência.
- Labirinto determinístico de 31×23 células, com corredor de entrada, seis
  salas de 3×3 e uma saída.
- Seis provas com mecânicas diferentes:
  1. campo ausente numa soma;
  2. metadados EXIF e numeral romano;
  3. diferença entre duas capturas;
  4. quatro fragmentos de QR para remontar por troca;
  5. extração de LSB de uma PNG;
  6. ficha de identificação com cinco campos.
- **Ele**: criatura com fala (legenda + `speechSynthesis`), perseguição por
  BFS, linha de visão, batimento cardíaco, ordens de “NÃO SE MOVA” e morte por
  contato. As salas de prova são o único lugar em que ele não entra.
- Mapa parcial que só mostra o que já foi visitado; salas aparecem quando o
  jogador chega perto.
- Passos sintetizados no ritmo do deslocamento, com alternância de pé.
- Trilha “H97Run0192c.exe” (Forest Kids Collective) via player oficial do
  YouTube; o áudio da criatura é posicional (HRTF), com volume e direção
  mudando conforme a distância e o lado de “Ele”.
- Lanterna em F, com luz curta e quente; sem ela, o labirinto é quase escuro.
- Piso, teto e paredes usam a mesma pedra procedural, sem emenda de material.
- Relatório final cifrado em AES-GCM. A chave é derivada das provas; o texto
  final só existe depois das seis.
- Persistência local das provas e mortes; recarregar não desfaz o que foi
  registrado.

## Regra de conteúdo

As descrições e os artefatos continuam sendo ficção. Nenhuma prova nomeia o
método, a ferramenta ou o formato: isso fica nas três pistas do pacote, como
no resto do arquivo. O jogo não adiciona dicas fora das pistas.

## Testes

```bash
npm test
npm run build
```

`tools/testar-enigmas.mjs` também verifica a presença dos arquivos do jogo
(index, CSS, script e áudio da criatura) e o canvas 480×300. O teste visual foi
feito no navegador em desktop (1280–1864 px) e mobile, com as seis provas
resolvidas e o relatório final aberto.

## Limites conhecidos do protótipo

- A arte é procedural/pixelada; não usa assets do ROAM0120 nem do PLMCG.
- O `speechSynthesis` depende das vozes instaladas no sistema; sem voz
  portuguesa ele cai para a voz padrão ou só legenda.
- O pointer lock não funciona em todos os navegadores móveis; no toque, a
  rotação é feita pelos botões.
- A trilha usa o player do YouTube, então precisa de rede; se o autoplay for
  bloqueado, o HUD mostra **MÚSICA: TOQUE**.
- O `?debug=1` só expõe teleporte/inspeção em `localhost`/`127.0.0.1`; não
  existe no domínio publicado.
- O jogo é uma peça separada do bundle React; ele não tem acesso ao estado de
  sessão do site, apenas ao próprio `localStorage`.
