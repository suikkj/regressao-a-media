/* O LABIRINTO DE CARLITO — protótipo de terror point-and-click em primeira pessoa.
   Sem dependências. Serve por HTTP (não abra por file://). */
(() => {
  "use strict";

  /* ───────────────────────── constantes ───────────────────────── */

  const ARQUIVO = "../../arquivos/";
  const CHAVE_SAVE = "ram.carlito.v1";
  const LARGURA = 480;
  const ALTURA = 300;
  const FOV = Math.PI / 3;
  const PLANO = Math.tan(FOV / 2);
  const VELOCIDADE = 1.18;
  const VELOCIDADE_GIRO = 1.42;
  const TEX = 128;
  const TEX_ESCALA = 0.58;

  // Hashes das respostas. Nenhuma resposta em texto no arquivo do jogo.
  // Cada estação é uma lista de campos; cada campo tem hashes aceitos e o
  // hash canônico usado para decifrar o relatório final.
  const HASHES = [
    [{ h: ["e62b827e82ff9cc5730da2ac6629763489faa3f3682f355808845eb095096ad9", "b6ac97c9fe6ed4fad84c96341df364e1b1b94874e31c256af4e653ba288af808"], k: "e62b827e82ff9cc5730da2ac6629763489faa3f3682f355808845eb095096ad9" }],
    [{ h: ["450fa250f23511111d69dd9dce05d8799f31d3be1d195d013ae9494c4197d3f3"], k: "450fa250f23511111d69dd9dce05d8799f31d3be1d195d013ae9494c4197d3f3" }],
    [{ h: ["4b4d723191af6adaa9217244d347bca8b494686c2758a1cf2c47eb68a8ce8c87", "fbbbd7d65ca0ea9fad29ca2bc97b9457381d8dba56f3bb41f3bffa5349874bad", "2c41f243d2d0680dce40c922cdd65b73146b62d2395640080f208b8627ac4d57"], k: "4b4d723191af6adaa9217244d347bca8b494686c2758a1cf2c47eb68a8ce8c87" }],
    [{ h: ["fdf75b9fb233724cb6742c32ae00c0f6e4f7a1db07faf1d7c722b33adc6fed74"], k: "fdf75b9fb233724cb6742c32ae00c0f6e4f7a1db07faf1d7c722b33adc6fed74" }],
    [{ h: ["e1b03f99f61c47a614171d2bbab97e0d4df172bbf2744eb00db8aa3f7688ba6a"], k: "e1b03f99f61c47a614171d2bbab97e0d4df172bbf2744eb00db8aa3f7688ba6a" }],
    [
      { h: ["1f88133c3472152c491850b85ee599256e52f86bbdca153f2f5ab2e3c18feb5f"], k: "1f88133c3472152c491850b85ee599256e52f86bbdca153f2f5ab2e3c18feb5f" },
      { h: ["776d4005cdef4c03261197eb4d3236d958a4f84ac68565acf369d2652b1a1d76"], k: "776d4005cdef4c03261197eb4d3236d958a4f84ac68565acf369d2652b1a1d76" },
      { h: ["4b4d723191af6adaa9217244d347bca8b494686c2758a1cf2c47eb68a8ce8c87", "fbbbd7d65ca0ea9fad29ca2bc97b9457381d8dba56f3bb41f3bffa5349874bad", "2c41f243d2d0680dce40c922cdd65b73146b62d2395640080f208b8627ac4d57"], k: "4b4d723191af6adaa9217244d347bca8b494686c2758a1cf2c47eb68a8ce8c87" },
      { h: ["691b11439034e389de2435df5175579af42abfbc0981f43418a77ad986de201c", "14b64ad14c16cf0c6eb3cb87cc89064ab59b0c11810366fd6c893d9354448793", "ce0169c07bda9e72ecc254c6791526aedc3108b956de4f8f11a65accfa67457e"], k: "691b11439034e389de2435df5175579af42abfbc0981f43418a77ad986de201c" },
      { h: ["f5409ce70db4bd2eed62e255ef5e1bc134a5e027266ea93f9d441c9f6c0ef28f", "ef13f0a13bf62759521f109435b545481c120e5f089b30fe27984948adce96cf", "ef13f0a13bf62759521f109435b545481c120e5f089b30fe27984948adce96cf"], k: "f5409ce70db4bd2eed62e255ef5e1bc134a5e027266ea93f9d441c9f6c0ef28f" },
    ],
  ];

  const RELATORIO_IV = "oIiiNcWv9E0rtkEa";
  const RELATORIO_CT = "rUMcSu8OtLE1i4p+jzr39PScYvHd1V3/wlaa1zAltg7ycLjEa/8POsEeaj3kqUOg1r8u/BO9TAUwQ6WiiUWh3COuwBh1w+IKUxFM18fBc8LT8e4lNRDtnhvPBtcAa6JEqsigx8B3GdUwkaNF5svVkcCmOfKzrMuJb6TGTRaIPccZ2vZqPVua6935p074J1Xt+S621JCbeEDcksWkMGhcfQ==";

  const ESTACOES = [
    {
      n: 1,
      id: "RAM-019",
      titulo: "O CAMPO QUE FALTA",
      intro: "Uma ficha de setor presa na parede. O último campo foi comido pelo mofo.",
      campos: [{ nome: "valor do campo ausente", placeholder: "resposta" }],
      corpo: () => `
        <div class="registro">
          <div class="fraco">REGISTRO DE SETOR · CÓPIA 04</div>
          <div style="margin-top:10px;font-size:18px;letter-spacing:.12em">01 · 07 · 13 · <span class="forte">██</span> · 04</div>
          <div class="sum" style="margin-top:10px">soma declarada: 30</div>
        </div>
        <p class="nota" style="margin-top:12px">O arquivo não explica o que faltou.</p>`,
    },
    {
      n: 2,
      id: "RAM-020",
      titulo: "FOTO DE REGISTRO",
      intro: "Uma fotografia de arquivo. O sujeito não olha para a câmera.",
      campos: [{ nome: "chave de indexação", placeholder: "resposta" }],
      corpo: () => `
        <img class="foto" src="${ARQUIVO}registro_07.jpg" alt="Registro fotográfico de arquivo, sujeito 07" />
        <button type="button" class="mini-botao" id="meta-btn">FICHA TÉCNICA</button>
        <div id="meta-painel" class="registro" hidden style="margin-top:10px">
          <div class="fraco">FICHA TÉCNICA / comentário</div>
          <div style="margin-top:8px">chave de indexação: <span class="romano">V̅ DCCCLXXXIX</span></div>
          <div class="fraco" style="margin-top:8px">sujeito 07 · registro fotográfico · T.U.R. / PGPM-07</div>
        </div>
        <p class="nota" style="margin-top:10px">O registro não diz mais nada.</p>`,
    },
    {
      n: 3,
      id: "RAM-021",
      titulo: "CAPTURA A / CAPTURA B",
      intro: "Duas capturas do mesmo corredor. O arquivo insiste que não há nada entre elas.",
      campos: [{ nome: "quantos moradores?", placeholder: "resposta" }],
      corpo: () => `
        <div class="duas-fotos">
          <img class="foto" src="${ARQUIVO}captura_a.png" alt="Captura A do corredor" />
          <img class="foto" src="${ARQUIVO}captura_b.png" alt="Captura B do corredor" />
        </div>
        <button type="button" class="mini-botao" id="diff-btn">COMPARAR</button>
        <canvas id="diff-canvas" width="450" height="310" hidden style="width:100%;border:1px solid #3b3126;margin-top:10px"></canvas>
        <p class="nota" style="margin-top:10px">As duas capturas foram feitas na mesma noite.</p>`,
    },
    {
      n: 4,
      id: "RAM-022",
      titulo: "QUATRO FRAGMENTOS",
      intro: "O leitor óptico morreu. Quatro pedaços do mesmo código estão soltos.",
      campos: [{ nome: "código do arquivo", placeholder: "resposta" }],
      corpo: () => `
        <p class="nota">Os fragmentos estão soltos sobre a mesa.</p>
        <div id="qr-grade" class="qr-grade" aria-label="Fragmentos do código"></div>
        <p id="qr-status" class="qr-ok"></p>
        <div id="qr-saida" class="saida" hidden></div>`,
    },
    {
      n: 5,
      id: "RAM-023",
      titulo: "A FOTO LIMPA",
      intro: "A foto passou por quatro leitores. Todos juraram que estava limpa.",
      campos: [{ nome: "palavra escondida", placeholder: "resposta" }],
      corpo: () => `
        <img id="foto-lsb" class="foto" src="${ARQUIVO}foto_arquivo.png" alt="Fotografia aparentemente limpa" />
        <button type="button" class="mini-botao" id="lsb-btn">REVELAR</button>
        <div id="lsb-saida" class="saida" hidden></div>
        <p class="nota" style="margin-top:10px">A foto não mudou de forma.</p>`,
    },
    {
      n: 6,
      id: "RAM-024",
      titulo: "FICHA DE IDENTIFICAÇÃO",
      intro: "Uma estrutura fala. O terminal abriu cinco campos e espera que você responda por ela.",
      campos: [
        { nome: "quem eu sou?", placeholder: "nome" },
        { nome: "quem me construiu?", placeholder: "nome" },
        { nome: "quantos moradores?", placeholder: "resposta" },
        { nome: "onde fico?", placeholder: "resposta" },
        { nome: "quantos giram?", placeholder: "resposta" },
      ],
      corpo: () => `
        <div class="documento">
          <h3>FICHA DE CAMPO 04 · AISHA</h3>
          <p>Localização: <span class="redigido">███████ de cinzas</span>, quarenta quilômetros a leste da capital remanescente.</p>
          <p>A estrutura é um habitat selado de planta circular, enterrado até a metade. A laje de acesso tem uma assinatura gravada à mão: <span class="redigido">██████</span>.</p>
          <p>Moradores: <span class="redigido">█</span>. Um dos dois não responde há onze anos — e não é a casa que fala quando eu chamo.</p>
          <p>Três anéis de metal giram em torno do núcleo. Nunca pararam. <span class="redigido">█</span> anéis.</p>
          <div class="bank">banco de palavras: AISHA · ISELIN · 2 · DESERTO · 3 · CAROLE · 4 · CIGARRA</div>
        </div>
        <p class="nota" style="margin-top:10px">A ficha está incompleta. O terminal não sabe por quê.</p>`,
    },
  ];

  /* ───────────────────────── livraria / livros ───────────────────────── */

  const LIVROS = [
    { id: "livro-almeida", titulo: "O Jardim de Cinzas", autor: "Almeida", ano: 1987, carimbo: "4", cor: "#6f3a2c" },
    { id: "livro-bastos", titulo: "A Casa Que Escuta", autor: "Bastos", ano: 1992, carimbo: "1", cor: "#314c4c" },
    { id: "livro-coutinho", titulo: "Cartas de um Cão Morto", autor: "Coutinho", ano: 1974, carimbo: "6", cor: "#5a3f5f" },
    { id: "livro-dias", titulo: "O Último Trem", autor: "Dias", ano: 2001, carimbo: "3", cor: "#6b5a28" },
    { id: "livro-esteves", titulo: "Manual do Vazio", autor: "Esteves", ano: 1968, carimbo: "2", cor: "#3d4f2e" },
    { id: "livro-ferreira", titulo: "A Noite dos Espelhos", autor: "Ferreira", ano: 1995, carimbo: "5", cor: "#5b2d34" },
  ];
  const ORDEM_LIVROS = [...LIVROS]
    .sort((a, b) => a.autor.localeCompare(b.autor, "pt-BR"))
    .map((l) => l.id);
  const SALA_LIVRARIA = { id: "livraria", nome: "Livraria", x: 7, y: 1 };
  let PORTA_TRANCADA = null;

  /* ───────────────────────── util / estado ───────────────────────── */

  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const norm = (s) => String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.,;:!?'"()]/g, "")
    .replace(/(^|[^\w])-(?=\d)/g, "$1\u2212")
    .replace(/[-_/\\]/g, " ")
    .replace(/\u2212/g, "-")
    .replace(/\s+/g, " ")
    .trim();

  async function sha256Hex(texto, prefixo = "RAM::ANS::") {
    const bytes = new TextEncoder().encode(prefixo + texto);
    const buf = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  const canvas = $("#tela");
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const estado = {
    iniciado: false,
    final: false,
    morto: false,
    puzzleAberto: false,
    mapaAberto: false,
    som: true,
    trilha: false,
    passosDist: 0,
    peEsq: false,
    salaAberta: false,
    livrosColetados: new Set(),
    livrariaSlots: [],
    cofreAberto: false,
    chave: false,
    portaAberta: false,
    cacadaIniciada: false,
    correndo: false,
    livroPerto: null,
    salaPerto: false,
    portaTrancadaPerto: false,
    resolvidas: {},
    mortes: 0,
    player: { x: 1.5, y: 1.5, dir: 0 },
    ele: { ativo: false, x: 0, y: 0, alvo: null, passo: 0, boost: 0, cooldown: 0 },
    parado: { ativo: false, t: 0, quebrou: false, cooldown: 14 },
    avisoCooldown: 0,
    visitados: new Set(),
    chaves: new Set(),
    ultimoPasso: 0,
    tempo: 0,
    ultimaFala: 0,
    mapa: null,
    estacaoPerto: null,
    saidaPerto: false,
    qrOrdem: [2, 0, 3, 1],
    qrSelecionado: null,
    qrResolvido: false,
  };

  const falas = [
    "Você voltou.",
    "Eu guardei o que sobrou de você.",
    "Não corra. O labirinto já sabe.",
    "As portas só abrem para quem lembra.",
    "Você está quase inteiro. É isso que me assusta.",
    "Não olhe para trás.",
    "Falta uma. Você sabe o que vai encontrar.",
    "Fique. Lá fora não existe mais.",
  ];
  const falasParado = [
    "Não se mova.",
    "Fique exatamente onde está.",
    "Eu ouço o seu peso.",
    "Não respire tão alto.",
  ];

  /* ───────────────────────── persistência ───────────────────────── */

  function carregarProgresso() {
    try {
      const bruto = localStorage.getItem(CHAVE_SAVE);
      if (!bruto) return;
      const dados = JSON.parse(bruto);
      if (!dados || typeof dados !== "object") return;
      if (dados.resolvidas && typeof dados.resolvidas === "object") {
        for (const [n, hs] of Object.entries(dados.resolvidas)) {
          const numero = Number(n);
          if (numero < 1 || numero > 6) continue;
          if (Array.isArray(hs) && hs.every((h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h))) {
            estado.resolvidas[numero] = hs;
          }
        }
      }
      if (Number.isFinite(dados.mortes)) estado.mortes = Math.max(0, Math.floor(dados.mortes));
      if (Number(dados.som) === 0) estado.som = false;
      if (Array.isArray(dados.livros)) {
        const ids = new Set(LIVROS.map((l) => l.id));
        for (const id of dados.livros) {
          if (ids.has(id)) estado.livrosColetados.add(id);
        }
      }
      if (Array.isArray(dados.livrariaSlots)) {
        const ids = new Set(LIVROS.map((l) => l.id));
        estado.livrariaSlots = dados.livrariaSlots.filter((id) => ids.has(id)).slice(0, 6);
      }
      estado.cofreAberto = dados.cofreAberto === true;
      estado.chave = dados.chave === true;
      estado.portaAberta = dados.portaAberta === true;
      estado.cacadaIniciada = dados.cacadaIniciada === true;
    } catch {
      /* modo privado */
    }
  }

  function salvarProgresso() {
    try {
      localStorage.setItem(CHAVE_SAVE, JSON.stringify({
        v: 1,
        resolvidas: estado.resolvidas,
        mortes: estado.mortes,
        som: estado.som ? 1 : 0,
        livros: [...estado.livrosColetados],
        livrariaSlots: estado.livrariaSlots,
        cofreAberto: estado.cofreAberto,
        chave: estado.chave,
        portaAberta: estado.portaAberta,
        cacadaIniciada: estado.cacadaIniciada,
      }));
    } catch {
      /* modo privado */
    }
  }

  const totalResolvidas = () => Object.keys(estado.resolvidas).filter((n) => HASHES[Number(n) - 1]).length;
  const tudoResolvido = () => totalResolvidas() >= 6;

  function atualizarHud() {
    $("#contador").textContent = String(totalResolvidas());
    $("#livros").textContent = String(estado.livrosColetados.size);
    $("#mortes").textContent = String(estado.mortes);
    $("#btn-som").textContent = estado.som ? "SOM: ON" : "SOM: OFF";
    const chave = $("#chave-hud");
    if (chave) chave.hidden = !estado.chave;
  }

  /* ───────────────────────── mapa ───────────────────────── */

  const COLS = 31;
  const ROWS = 23;
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const SEED = 0xca7411;

  function rng(seed) {
    let t = seed >>> 0;
    return () => {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function bfsDistancias(g, sx, sy) {
    const d = Array.from({ length: ROWS }, () => Array(COLS).fill(-1));
    const fila = [[sx, sy]];
    d[sy][sx] = 0;
    for (let h = 0; h < fila.length; h += 1) {
      const [x, y] = fila[h];
      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        if (g[ny][nx] !== 0 || d[ny][nx] >= 0) continue;
        d[ny][nx] = d[y][x] + 1;
        fila.push([nx, ny]);
      }
    }
    return d;
  }

  function cavarSala(g, x, y) {
    for (let yy = y - 1; yy <= y + 1; yy += 1) {
      for (let xx = x - 1; xx <= x + 1; xx += 1) {
        if (xx > 0 && yy > 0 && xx < COLS - 1 && yy < ROWS - 1) g[yy][xx] = 0;
      }
    }
  }

  function construirLabirinto(seed) {
    const rnd = rng(seed);
    const g = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
    const vistos = new Set(["1,1"]);
    const pilha = [[1, 1]];
    g[1][1] = 0;

    while (pilha.length) {
      const [x, y] = pilha[pilha.length - 1];
      const opcoes = [];
      for (const [dx, dy] of DIRS) {
        const nx = x + dx * 2;
        const ny = y + dy * 2;
        if (nx > 0 && ny > 0 && nx < COLS - 1 && ny < ROWS - 1 && g[ny][nx] === 1 && !vistos.has(`${nx},${ny}`)) {
          opcoes.push([nx, ny, dx, dy]);
        }
      }
      if (!opcoes.length) {
        pilha.pop();
        continue;
      }
      const [nx, ny, dx, dy] = opcoes[Math.floor(rnd() * opcoes.length)];
      g[y + dy][x + dx] = 0;
      g[ny][nx] = 0;
      vistos.add(`${nx},${ny}`);
      pilha.push([nx, ny]);
    }

    // Pequenas voltas: um labirinto perfeito é bonito, mas uma criatura presa
    // num único corredor é injusta.
    for (let i = 0; i < 90; i += 1) {
      const x = 1 + Math.floor(rnd() * (COLS - 2));
      const y = 1 + Math.floor(rnd() * (ROWS - 2));
      if (g[y][x] !== 1) continue;
      if ((g[y][x - 1] === 0 && g[y][x + 1] === 0) || (g[y - 1][x] === 0 && g[y + 1][x] === 0)) {
        g[y][x] = 0;
      }
    }

    // Corredor de entrada: o jogador precisa ver o labirinto antes de encarar
    // uma parede a dois passos. Ele também garante que a célula inicial não
    // nasça num bolsão fechado pelo sorteio.
    for (let x = 1; x < Math.min(COLS - 1, 9); x += 1) {
      g[1][x] = 0;
    }

    let d = bfsDistancias(g, 1, 1);
    const candidatos = [];
    for (let y = 1; y < ROWS - 1; y += 1) {
      for (let x = 1; x < COLS - 1; x += 1) {
        if (g[y][x] === 0 && d[y][x] >= 6) candidatos.push([x, y, d[y][x]]);
      }
    }
    candidatos.sort((a, b) => b[2] - a[2]);

    const estacoes = [];
    for (const [x, y] of candidatos) {
      if (estacoes.every((s) => Math.abs(s.x - x) + Math.abs(s.y - y) >= 6)) {
        estacoes.push({ x, y });
        if (estacoes.length === 6) break;
      }
    }
    if (estacoes.length < 6) {
      for (const [x, y] of candidatos) {
        if (estacoes.every((s) => Math.abs(s.x - x) + Math.abs(s.y - y) >= 3)) {
          estacoes.push({ x, y });
          if (estacoes.length === 6) break;
        }
      }
    }
    if (estacoes.length < 6) return null;

    for (const s of estacoes) cavarSala(g, s.x, s.y);
    d = bfsDistancias(g, 1, 1);

    let saida = null;
    let melhor = -1;
    for (let y = 1; y < ROWS - 1; y += 1) {
      for (let x = 1; x < COLS - 1; x += 1) {
        if (g[y][x] !== 0 || d[y][x] < 0) continue;
        if (estacoes.some((s) => Math.abs(s.x - x) < 3 && Math.abs(s.y - y) < 3)) continue;
        if (d[y][x] > melhor) {
          melhor = d[y][x];
          saida = { x, y };
        }
      }
    }
    if (!saida) return null;

    // Numera as salas da mais próxima para a mais distante. A primeira prova
    // não deve ficar a vinte minutos de caminhada.
    const dFinal = bfsDistancias(g, 1, 1);
    estacoes.sort((a, b) => (dFinal[a.y][a.x] ?? 999) - (dFinal[b.y][b.x] ?? 999));
    for (let i = 0; i < estacoes.length; i += 1) {
      estacoes[i].n = i + 1;
      estacoes[i].resolvida = false;
    }
    return { g, estacoes, saida };
  }

  function criarMapa() {
    for (let tentativa = 0; tentativa < 30; tentativa += 1) {
      const m = construirLabirinto(SEED + tentativa);
      if (!m) continue;
      const d = bfsDistancias(m.g, 1, 1);
      if (m.estacoes.every((s) => d[s.y][s.x] >= 0) && d[m.saida.y][m.saida.x] >= 0) return m;
    }
    // Fallback improvável: um corredor reto com seis salas.
    const g = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
    for (let x = 1; x < COLS - 1; x += 1) g[11][x] = 0;
    const estacoes = [3, 7, 11, 15, 19, 23].map((x, i) => ({ x, y: 11, n: i + 1, resolvida: false }));
    for (const s of estacoes) cavarSala(g, s.x, s.y);
    return { g, estacoes, saida: { x: 29, y: 11 } };
  }

  function posicionarColecionaveis(m) {
    const d = bfsDistancias(m.g, 1, 1);
    const bloqueados = new Set();
    for (const s of m.estacoes) {
      for (let y = s.y - 2; y <= s.y + 2; y += 1) {
        for (let x = s.x - 2; x <= s.x + 2; x += 1) bloqueados.add(`${x},${y}`);
      }
    }
    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 10; x += 1) bloqueados.add(`${x},${y}`);
    }
    bloqueados.add(`${SALA_LIVRARIA.x},${SALA_LIVRARIA.y}`);
    const livres = [];
    for (let y = 1; y < ROWS - 1; y += 1) {
      for (let x = 1; x < COLS - 1; x += 1) {
        if (m.g[y][x] !== 0 || d[y][x] < 6) continue;
        if (bloqueados.has(`${x},${y}`)) continue;
        if (Math.abs(x - m.saida.x) < 2 && Math.abs(y - m.saida.y) < 2) continue;
        livres.push({ x, y, d: d[y][x] });
      }
    }
    livres.sort((a, b) => a.d - b.d);
    const usados = new Set();
    const livros = [];
    const alvos = [10, 22, 36, 49, 62, 74];
    for (let i = 0; i < LIVROS.length; i += 1) {
      let escolhido = null;
      let melhor = Infinity;
      for (const c of livres) {
        if (usados.has(`${c.x},${c.y}`)) continue;
        const pontos = Math.abs(c.d - alvos[i]);
        if (pontos < melhor) {
          melhor = pontos;
          escolhido = c;
        }
      }
      if (!escolhido) escolhido = livres.find((c) => !usados.has(`${c.x},${c.y}`));
      if (!escolhido) break;
      usados.add(`${escolhido.x},${escolhido.y}`);
      livros.push({ ...LIVROS[i], x: escolhido.x, y: escolhido.y });
    }
    m.livros = livros;
    // A porta trancada fica depois dos livros, mas antes de a pessoa se perder
    // no fundo do labirinto. Ela não coincide com uma estação ou com um livro.
    let porta = null;
    let melhorPorta = Infinity;
    for (const c of livres) {
      if (usados.has(`${c.x},${c.y}`)) continue;
      if (c.d < 34) continue;
      const pontos = Math.abs(c.d - 58);
      if (pontos < melhorPorta) {
        melhorPorta = pontos;
        porta = c;
      }
    }
    m.portaTrancada = porta ? { x: porta.x, y: porta.y } : null;
    return m;
  }

  function dentroMapa(x, y) {
    return x >= 0 && y >= 0 && x < COLS && y < ROWS;
  }

  function parede(x, y) {
    if (!dentroMapa(x, y)) return 1;
    return estado.mapa.g[y][x];
  }

  function podeAndar(x, y) {
    const r = 0.18;
    return !parede(Math.floor(x - r), Math.floor(y - r)) &&
      !parede(Math.floor(x + r), Math.floor(y - r)) &&
      !parede(Math.floor(x - r), Math.floor(y + r)) &&
      !parede(Math.floor(x + r), Math.floor(y + r));
  }

  /* ───────────────────────── texturas ───────────────────────── */

  /**
   * Pedra procedural, sem emenda visível: os termos de baixa frequência são
   * periódicos e o veio grosso atravessa a borda da textura. A mesma pedra é
   * usada em paredes, piso e teto; a diferença fica só na luz.
   */
  function texturaPedra() {
    const c = document.createElement("canvas");
    c.width = TEX;
    c.height = TEX;
    const g = c.getContext("2d");
    const img = g.createImageData(TEX, TEX);
    const TAU = Math.PI * 2;
    const aleatorio = (x, y) => {
      const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return n - Math.floor(n);
    };
    for (let y = 0; y < TEX; y += 1) {
      for (let x = 0; x < TEX; x += 1) {
        const u = x / TEX;
        const v = y / TEX;
        const veio =
          0.19 * Math.sin(TAU * (u * 3 + 0.13)) * Math.cos(TAU * (v * 2 - 0.07)) +
          0.12 * Math.sin(TAU * (u * 7 - v * 5 + 0.31)) +
          0.07 * Math.cos(TAU * (u * 13 + v * 11 + 0.19)) +
          0.035 * Math.sin(TAU * (u * 23 - v * 19));
        const grao = (aleatorio(x, y) - 0.5) * 18;
        const poro = aleatorio(x + 41, y + 17) < 0.035 ? -22 : 0;
        const musgo = Math.max(0, Math.sin(TAU * (u * 2.4 + v * 1.7 + 0.4))) * 7;
        const r = clamp(106 + veio * 47 + grao + poro, 0, 255);
        const gg = clamp(101 + veio * 44 + grao + poro + musgo, 0, 255);
        const bb = clamp(89 + veio * 36 + grao + poro + musgo * 0.45, 0, 255);
        const i = (y * TEX + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = gg;
        img.data[i + 2] = bb;
        img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    // Rachaduras finas e manchas de umidade. Ficam por cima, com pouco contraste.
    g.globalAlpha = 0.28;
    g.strokeStyle = "#2f2a22";
    g.lineWidth = 1;
    for (let i = 0; i < 10; i += 1) {
      const x = Math.random() * TEX;
      const y = Math.random() * TEX;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + (Math.random() - 0.5) * 42, y + 18, x + (Math.random() - 0.5) * 42, 70, x + (Math.random() - 0.5) * 58, TEX);
      g.stroke();
    }
    g.globalAlpha = 0.12;
    g.fillStyle = "#1b2118";
    for (let i = 0; i < 28; i += 1) {
      g.beginPath();
      g.arc(Math.random() * TEX, Math.random() * TEX, Math.random() * 10 + 2, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  const PEDRA = texturaPedra();
  const PEDRA_PIXELS = PEDRA.getContext("2d").getImageData(0, 0, TEX, TEX).data;
  // Todas as paredes usam a mesma pedra; a variação vem da luz, não do material.
  const TEXTURAS = [null, PEDRA, PEDRA, PEDRA, PEDRA];

  /* ───────────────────────── áudio ───────────────────────── */

  const audio = {
    ctx: null,
    master: null,
    drone: null,
    coracaoTimer: null,
    caca: {
      buffer: null,
      source: null,
      panner: null,
      gain: null,
      distorcao: null,
      filtro: null,
      drive: -1,
      carregando: false,
      falhou: false,
    },
  };

  const TRILHA_YOUTUBE = "jpY2Tlk52kA";
  const trilha = { player: null, pronto: false, pendente: false, falhou: false, tocando: false, bloqueado: false };

  function iniciarAudio() {
    if (audio.ctx) {
      audio.ctx.resume?.();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = estado.som ? 0.55 : 0;
    audio.master.connect(audio.ctx.destination);

    const filtro = audio.ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 180;
    filtro.Q.value = 2;
    filtro.connect(audio.master);

    const o1 = audio.ctx.createOscillator();
    const o2 = audio.ctx.createOscillator();
    o1.type = "sawtooth";
    o2.type = "sine";
    o1.frequency.value = 42;
    o2.frequency.value = 55.7;
    const g1 = audio.ctx.createGain();
    const g2 = audio.ctx.createGain();
    g1.gain.value = 0.035;
    g2.gain.value = 0.05;
    o1.connect(g1);
    o2.connect(g2);
    g1.connect(filtro);
    g2.connect(filtro);
    o1.start();
    o2.start();
    audio.drone = { o1, o2, g1, g2 };

    setTimeout(() => heartbeat(), 1800);
    carregarCaca();
    atualizarOuvinte();
  }

  function nota(freq, quando, dur, vol = 0.035, tipo = "sine") {
    if (!audio.ctx || !estado.som) return;
    const t = audio.ctx.currentTime + quando;
    const o = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    o.type = tipo;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(audio.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function ruido(dur = 0.3, vol = 0.12, freq = 700) {
    if (!audio.ctx || !estado.som) return;
    const n = Math.floor(audio.ctx.sampleRate * dur);
    const buf = audio.ctx.createBuffer(1, n, audio.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = audio.ctx.createBufferSource();
    src.buffer = buf;
    const f = audio.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = freq;
    const g = audio.ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(audio.master);
    src.start();
  }

  function ruidoPasso(vol = 0.08) {
    if (!audio.ctx || !estado.som) return;
    const dur = 0.16;
    const n = Math.floor(audio.ctx.sampleRate * dur);
    const buf = audio.ctx.createBuffer(1, n, audio.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) {
      const t = i / n;
      d[i] = (Math.random() * 2 - 1) * (1 - t) ** 2.2;
    }
    const src = audio.ctx.createBufferSource();
    src.buffer = buf;
    const f = audio.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 360 + Math.random() * 180;
    f.Q.value = 0.8;
    const g = audio.ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(audio.master);
    src.start();
  }

  function passo(correndo = false) {
    if (!audio.ctx || !estado.som) return;
    estado.peEsq = !estado.peEsq;
    const alterna = estado.peEsq ? 1 : 0.88;
    const forca = correndo ? 1.22 : 1;
    nota((estado.peEsq ? 53 : 59) * (correndo ? 1.08 : 1), 0, correndo ? 0.1 : 0.14, 0.045 * alterna * forca, "triangle");
    ruidoPasso((correndo ? 0.095 : 0.075) * alterna);
    if (Math.random() < (correndo ? 0.42 : 0.28)) ruido(0.09, 0.018, 800);
  }

  function heartbeat() {
    if (!audio.ctx || !estado.iniciado || estado.final || estado.morto) return;
    const d = distancia(estado.player, estado.ele);
    const emCacada = estado.ele.ativo && estado.cacadaIniciada && !estado.salaAberta;
    if (emCacada) {
      const freq = 42 + Math.max(0, 10 - d) * 2.4;
      nota(freq, 0, 0.18, 0.085, "sine");
      nota(freq * 1.01, 0.19, 0.15, 0.06, "sine");
      if (d < 4) ruido(0.08, 0.05, 180);
    }
    const intervalo = emCacada
      ? clamp(760 - (9 - Math.min(d, 9)) * 58, 260, 780)
      : (estado.salaAberta ? 1500 : 1900);
    audio.coracaoTimer = setTimeout(heartbeat, intervalo);
  }

  function falar(texto) {
    // A criatura fala por legenda e pelo desenho do som; não há voz sintética.
    legenda(`<b>ELE</b> ${texto}`);
  }

  function legenda(html, ms = 5200) {
    const el = $("#legenda");
    el.innerHTML = html;
    clearTimeout(legenda.timer);
    legenda.timer = setTimeout(() => {
      el.innerHTML = "";
    }, ms);
  }

  function alternarSom() {
    estado.som = !estado.som;
    if (audio.master) audio.master.gain.value = estado.som ? 0.55 : 0;
    if (!estado.som) {
      pararCaca(false);
    } else if (estado.ele.ativo) {
      iniciarCaca();
    }
    aplicarVolumeTrilha();
    atualizarHud();
    salvarProgresso();
  }

  /* ───────────────────── som da criatura (posicional) ───────────────────── */

  async function carregarCaca() {
    if (!audio.ctx || audio.caca.buffer || audio.caca.carregando || audio.caca.falhou) return;
    audio.caca.carregando = true;
    try {
      const resposta = await fetch(new URL("./audio/caca.mp3", location.href));
      if (!resposta.ok) throw new Error("audio");
      const dados = await resposta.arrayBuffer();
      audio.caca.buffer = await audio.ctx.decodeAudioData(dados);
    } catch {
      audio.caca.falhou = true;
    } finally {
      audio.caca.carregando = false;
    }
  }

  function posicionarOuvinte() {
    if (!audio.ctx) return;
    const p = estado.player;
    const l = audio.ctx.listener;
    const t = audio.ctx.currentTime;
    const fx = Math.cos(p.dir);
    const fy = Math.sin(p.dir);
    if (l.positionX) {
      l.positionX.setValueAtTime(p.x, t);
      l.positionY.setValueAtTime(0, t);
      l.positionZ.setValueAtTime(p.y, t);
      l.forwardX.setValueAtTime(fx, t);
      l.forwardY.setValueAtTime(0, t);
      l.forwardZ.setValueAtTime(fy, t);
      l.upX.setValueAtTime(0, t);
      l.upY.setValueAtTime(1, t);
      l.upZ.setValueAtTime(0, t);
    } else if (l.setPosition) {
      l.setPosition(p.x, 0, p.y);
      l.setOrientation(fx, 0, fy, 0, 1, 0);
    }
  }

  function atualizarOuvinte() {
    posicionarOuvinte();
  }

  function curvaDistorcao(drive) {
    const n = 1024;
    const curva = new Float32Array(n);
    const k = Math.max(0.001, drive) * 34;
    for (let i = 0; i < n; i += 1) {
      const x = (i * 2) / (n - 1) - 1;
      curva[i] = Math.tanh(k * x) / Math.tanh(k);
    }
    return curva;
  }

  function iniciarCaca() {
    if (!audio.ctx || !estado.som || !estado.ele.ativo || estado.final || estado.morto || estado.salaAberta || audio.caca.falhou) return;
    if (!audio.caca.buffer) {
      carregarCaca().then(() => {
        if (estado.ele.ativo && estado.som) iniciarCaca();
      });
      return;
    }
    if (audio.caca.source) {
      atualizarCaca();
      return;
    }
    const fonte = audio.ctx.createBufferSource();
    fonte.buffer = audio.caca.buffer;
    fonte.loop = true;
    const panner = audio.ctx.createPanner();
    panner.panningModel = "HRTF";
    panner.distanceModel = "inverse";
    panner.refDistance = 1.2;
    panner.maxDistance = 28;
    panner.rolloffFactor = 0.9;
    const filtro = audio.ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 9000;
    filtro.Q.value = 0.7;
    const distorcao = audio.ctx.createWaveShaper();
    distorcao.oversample = "4x";
    distorcao.curve = curvaDistorcao(0.08);
    const ganho = audio.ctx.createGain();
    ganho.gain.value = 0.72;
    fonte.connect(filtro);
    filtro.connect(distorcao);
    distorcao.connect(panner);
    panner.connect(ganho);
    ganho.connect(audio.master);
    audio.caca.source = fonte;
    audio.caca.panner = panner;
    audio.caca.gain = ganho;
    audio.caca.filtro = filtro;
    audio.caca.distorcao = distorcao;
    audio.caca.drive = 0.08;
    fonte.start();
    atualizarCaca();
  }

  function atualizarCaca() {
    if (!audio.ctx || !audio.caca.source || !audio.caca.panner) return;
    const t = audio.ctx.currentTime;
    const e = estado.ele;
    posicionarOuvinte();
    const panner = audio.caca.panner;
    if (panner.positionX) {
      panner.positionX.setValueAtTime(e.x, t);
      panner.positionY.setValueAtTime(0, t);
      panner.positionZ.setValueAtTime(e.y, t);
    } else if (panner.setPosition) {
      panner.setPosition(e.x, 0, e.y);
    }
    const d = distancia(estado.player, estado.ele);
    const perto = clamp(1 - d / 11, 0, 1);
    const drive = clamp(0.08 + perto * 0.88, 0.08, 0.96);
    if (audio.caca.distorcao && Math.abs(drive - audio.caca.drive) > 0.06) {
      audio.caca.distorcao.curve = curvaDistorcao(drive);
      audio.caca.drive = drive;
    }
    if (audio.caca.filtro) {
      audio.caca.filtro.frequency.setTargetAtTime(9400 - perto * 6900, t, 0.08);
    }
    if (audio.caca.gain) {
      audio.caca.gain.gain.setTargetAtTime(0.58 + perto * 0.3, t, 0.1);
    }
  }

  function pararCaca(fade = true) {
    const fonte = audio.caca.source;
    if (!fonte) return;
    audio.caca.source = null;
    try {
      if (fade && audio.caca.gain && audio.ctx) {
        const t = audio.ctx.currentTime;
        audio.caca.gain.gain.cancelScheduledValues(t);
        audio.caca.gain.gain.setValueAtTime(audio.caca.gain.gain.value, t);
        audio.caca.gain.gain.linearRampToValueAtTime(0.0001, t + 0.35);
        fonte.stop(t + 0.4);
      } else {
        fonte.stop();
      }
    } catch {
      /* já parou */
    }
    audio.caca.panner = null;
    audio.caca.gain = null;
    audio.caca.distorcao = null;
    audio.caca.filtro = null;
    audio.caca.drive = -1;
  }

  /* ───────────────────────── trilha do YouTube ───────────────────────── */

  function aplicarVolumeTrilha() {
    if (!trilha.player || !trilha.player.setVolume) return;
    try {
      trilha.player.setVolume(estado.som && estado.trilha ? 32 : 0);
    } catch {
      /* player ainda não está pronto */
    }
  }

  function criarPlayerTrilha() {
    if (trilha.player || trilha.falhou) return;
    if (!window.YT || !window.YT.Player) {
      trilha.pendente = true;
      return;
    }
    trilha.player = null;
    try {
      trilha.player = new window.YT.Player("trilha-player", {
        height: "1",
        width: "1",
        videoId: TRILHA_YOUTUBE,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          loop: 1,
          playlist: TRILHA_YOUTUBE,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (e) => {
            trilha.pronto = true;
            e.target.setVolume(estado.som && estado.trilha ? 32 : 0);
            if (estado.trilha) e.target.playVideo();
          },
          onStateChange: (e) => {
            trilha.tocando = e.data === window.YT.PlayerState.PLAYING;
            if (trilha.tocando) {
              trilha.bloqueado = false;
              if (!estado.puzzleAberto && !estado.mapaAberto && !estado.salaAberta) canvas.focus({ preventScroll: true });
            }
            atualizarHud();
            atualizarMenuTrilha();
            if (estado.trilha && e.data === window.YT.PlayerState.ENDED) e.target.playVideo();
          },
          onError: () => {
            trilha.falhou = true;
            estado.trilha = false;
            atualizarHud();
            atualizarMenuTrilha();
          },
        },
      });
      setTimeout(() => {
        const iframe = document.querySelector("#trilha-player iframe");
        if (iframe) {
          iframe.setAttribute("tabindex", "-1");
          iframe.setAttribute("aria-hidden", "true");
        }
      }, 100);
    } catch {
      trilha.falhou = true;
      estado.trilha = false;
      atualizarHud();
    }
    trilha.pendente = false;
  }

  function tentarTocarTrilha() {
    if (!estado.trilha || !trilha.player || !trilha.player.playVideo) return false;
    try {
      trilha.player.setVolume(estado.som ? 32 : 0);
      trilha.player.playVideo();
      trilha.bloqueado = false;
      return true;
    } catch {
      return false;
    }
  }

  function iniciarTrilha() {
    estado.trilha = true;
    criarPlayerTrilha();
    tentarTocarTrilha();
    atualizarHud();
    atualizarMenuTrilha();
    aplicarVolumeTrilha();
    setTimeout(() => {
      if (estado.trilha && !trilha.tocando) {
        trilha.bloqueado = true;
        atualizarHud();
        atualizarMenuTrilha();
        toast("MÚSICA: toque na trilha para liberar o áudio do menu.", 4600);
      }
    }, 1500);
  }

  function pararTrilha() {
    estado.trilha = false;
    trilha.tocando = false;
    if (trilha.player && trilha.player.pauseVideo) {
      try { trilha.player.pauseVideo(); } catch { /* */ }
    }
    atualizarHud();
    atualizarMenuTrilha();
  }

  function alternarTrilha() {
    if (estado.trilha && trilha.tocando) {
      pararTrilha();
    } else if (estado.trilha) {
      if (!tentarTocarTrilha()) iniciarTrilha();
      else atualizarHud();
    } else {
      iniciarTrilha();
    }
  }

  window.addEventListener("carlito:yt", () => {
    trilha.pronto = false;
    if (trilha.pendente || estado.trilha) criarPlayerTrilha();
  });

  /* ───────────────────────── criatura ───────────────────────── */

  function distancia(a, b) {
    return Math.hypot((a.x ?? 0) - (b.x ?? 0), (a.y ?? 0) - (b.y ?? 0));
  }

  function semParede(ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const passos = Math.ceil(Math.hypot(dx, dy) * 8);
    for (let i = 1; i < passos; i += 1) {
      const t = i / passos;
      if (parede(Math.floor(ax + dx * t), Math.floor(ay + dy * t))) return false;
    }
    return true;
  }

  function celulaJogador() {
    return { x: Math.floor(estado.player.x), y: Math.floor(estado.player.y) };
  }

  function proximoPasso(sx, sy, tx, ty) {
    const d = bfsDistancias(estado.mapa.g, tx, ty);
    if (d[sy][sx] < 0) return null;
    let melhor = null;
    let valor = d[sy][sx];
    for (const [dx, dy] of DIRS) {
      const nx = sx + dx;
      const ny = sy + dy;
      if (!dentroMapa(nx, ny) || estado.mapa.g[ny][nx] !== 0) continue;
      if (d[ny][nx] >= 0 && d[ny][nx] < valor) {
        valor = d[ny][nx];
        melhor = { x: nx, y: ny };
      }
    }
    return melhor;
  }

  function posicaoLivreLonge(minDist = 7) {
    const livres = [];
    for (let y = 1; y < ROWS - 1; y += 1) {
      for (let x = 1; x < COLS - 1; x += 1) {
        if (estado.mapa.g[y][x] === 0 && Math.hypot(x + 0.5 - estado.player.x, y + 0.5 - estado.player.y) > minDist) {
          livres.push({ x: x + 0.5, y: y + 0.5 });
        }
      }
    }
    return livres[Math.floor(Math.random() * livres.length)] || { x: 1.5, y: 1.5 };
  }

  function ativarEle() {
    if (estado.ele.ativo || estado.final || !estado.chave || estado.portaAberta) return;
    estado.cacadaIniciada = true;
    const p = posicaoLivreLonge(8);
    estado.ele = {
      ativo: true,
      x: p.x,
      y: p.y,
      alvo: null,
      passo: 0,
      boost: 0,
      cooldown: 4,
    };
    estado.parado = { ativo: false, t: 0, quebrou: false, cooldown: 15 };
    falar(falas[0], true);
    legenda("O corredor mudou de temperatura. Alguma coisa acordou.", 3600);
    iniciarCaca();
  }

  function jogadorEmSala() {
    return estado.mapa.estacoes.some((s) => Math.hypot(estado.player.x - (s.x + 0.5), estado.player.y - (s.y + 0.5)) < 2.25);
  }

  function atualizarEle(dt) {
    if (!estado.ele.ativo || !estado.cacadaIniciada || estado.final || estado.morto || estado.puzzleAberto || estado.salaAberta) return;
    const ele = estado.ele;
    ele.cooldown -= dt;
    ele.boost = Math.max(0, ele.boost - dt);
    atualizarCaca();

    if (estado.parado.ativo) {
      estado.parado.t -= dt;
      if (estado.chaves.has("f") || estado.chaves.has("b") || estado.chaves.has("l") || estado.chaves.has("r")) {
        estado.parado.quebrou = true;
      }
      if (estado.parado.t <= 0) {
        estado.parado.ativo = false;
        if (estado.parado.quebrou) {
          ele.boost = 4;
          falar("Você se moveu.");
          legenda("ELE: Você se moveu.", 2600);
          estado.parado.cooldown = 8;
        } else {
          const p = posicaoLivreLonge(9);
          ele.x = p.x;
          ele.y = p.y;
          falar("Bom garoto.", true);
          estado.parado.cooldown = 14;
        }
        $("#alerta").hidden = true;
      }
      return;
    }

    if (jogadorEmSala()) {
      // As salas de prova são o único lugar em que Ele não entra. O jogador
      // ainda pode ser pego ao sair; a pausa é um contrato, não um escudo.
      return;
    }

    const dist = distancia(estado.player, ele);
    if (dist < 0.72) {
      morrer();
      return;
    }

    if (ele.cooldown <= 0 && !estado.parado.ativo) {
      if (dist < 5.8 && semParede(estado.player.x, estado.player.y, ele.x, ele.y) && estado.parado.cooldown <= 0) {
        estado.parado = { ativo: true, t: 2.6, quebrou: false, cooldown: 16 };
        $("#alerta").hidden = false;
        $("#alerta-sub").textContent = "Ele está ouvindo.";
        falar(falasParado[Math.floor(Math.random() * falasParado.length)], true);
        ele.cooldown = 2.5;
      }
    }

    ele.passo -= dt;
    if (!ele.alvo || ele.passo <= 0) {
      const alvo = proximoPasso(Math.floor(ele.x), Math.floor(ele.y), Math.floor(estado.player.x), Math.floor(estado.player.y));
      ele.alvo = alvo ? { x: alvo.x + 0.5, y: alvo.y + 0.5 } : null;
      ele.passo = 0.25;
    }
    if (ele.alvo) {
      const dx = ele.alvo.x - ele.x;
      const dy = ele.alvo.y - ele.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.08) {
        ele.x = ele.alvo.x;
        ele.y = ele.alvo.y;
        ele.alvo = null;
      } else {
        const vel = (1.05 + (ele.boost > 0 ? 0.9 : 0)) * dt;
        ele.x += (dx / d) * Math.min(vel, d);
        ele.y += (dy / d) * Math.min(vel, d);
      }
    }
  }

  function morrer() {
    if (estado.morto || estado.final) return;
    estado.morto = true;
    estado.mortes += 1;
    salvarProgresso();
    atualizarHud();
    falar("Não era para você estar aqui.");
    pararCaca(false);
    ruido(1.4, 0.7, 1200);
    nota(31, 0, 2.2, 0.18, "sawtooth");
    $("#morto-sub").textContent = Math.random() < 0.5
      ? "Ele encontrou você no corredor. A contagem recomeça."
      : "O labirinto engoliu o resto. As provas continuam onde estavam.";
    $("#morto").hidden = false;
    $("#touch").style.display = "none";
  }

  function renascer() {
    estado.morto = false;
    estado.player = { x: 1.5, y: 1.5, dir: 0 };
    estado.chaves.clear();
    estado.passosDist = 0;
    estado.ele.ativo = false;
    estado.parado = { ativo: false, t: 0, quebrou: false, cooldown: 10 };
    $("#morto").hidden = true;
    $("#alerta").hidden = true;
    $("#touch").style.display = "";
    setTimeout(() => {
      if (!estado.final && estado.cacadaIniciada && !estado.portaAberta) iniciarCacada();
    }, 1600);
  }

  /* ───────────────────────── movimentação ───────────────────────── */

  const teclas = estado.chaves;

  function lerEntrada() {
    if (!estado.iniciado || estado.puzzleAberto || estado.mapaAberto || estado.salaAberta || estado.final || estado.morto) return;
    const dt = Math.min(0.05, estado.dt || 0.016);
    let moveu = false;
    const p = estado.player;
    const frenteX = Math.cos(p.dir);
    const frenteY = Math.sin(p.dir);
    const ladoX = Math.cos(p.dir + Math.PI / 2);
    const ladoY = Math.sin(p.dir + Math.PI / 2);
    let mx = 0;
    let my = 0;
    if (teclas.has("f")) { mx += frenteX; my += frenteY; }
    if (teclas.has("b")) { mx -= frenteX; my -= frenteY; }
    if (teclas.has("l")) { mx -= ladoX; my -= ladoY; }
    if (teclas.has("r")) { mx += ladoX; my += ladoY; }
    if (mx || my) {
      const len = Math.hypot(mx, my);
      const correndo = teclas.has("correr");
      estado.correndo = correndo;
      const antesX = p.x;
      const antesY = p.y;
      const velocidade = VELOCIDADE * (correndo ? 1.72 : 1);
      const vx = (mx / len) * velocidade * dt;
      const vy = (my / len) * velocidade * dt;
      if (podeAndar(p.x + vx, p.y)) p.x += vx;
      if (podeAndar(p.x, p.y + vy)) p.y += vy;
      const andou = Math.hypot(p.x - antesX, p.y - antesY);
      estado.passosDist += andou;
      const intervaloPasso = correndo ? 0.43 : 0.58;
      if (estado.passosDist >= intervaloPasso) {
        estado.passosDist = 0;
        passo(correndo);
      }
      moveu = andou > 0.0001;
    } else {
      estado.correndo = false;
      estado.passosDist = Math.min(estado.passosDist, 0.57);
    }
    if (teclas.has("girar_l")) p.dir -= VELOCIDADE_GIRO * dt;
    if (teclas.has("girar_r")) p.dir += VELOCIDADE_GIRO * dt;
    p.dir = (p.dir + Math.PI * 2) % (Math.PI * 2);

    if (!moveu) estado.andando = 0;

    const cx = Math.floor(p.x);
    const cy = Math.floor(p.y);
    for (let y = cy - 2; y <= cy + 2; y += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        if (dentroMapa(x, y)) estado.visitados.add(`${x},${y}`);
      }
    }
  }

  /* ───────────────────────── render ───────────────────────── */

  const zbuffer = new Array(LARGURA).fill(Infinity);
  const fundo = ctx.createImageData(LARGURA, ALTURA);

  /**
   * Piso e teto são a mesma pedra das paredes, projetada em perspectiva. O
   * buffer é escrito de uma vez e as colunas das paredes são desenhadas por
   * cima; assim a transição parede/piso não tem costura de gradiente.
   */
  function desenharFundo(p, dirX, dirY, planoX, planoY) {
    const dados = fundo.data;
    const r0x = dirX - planoX;
    const r0y = dirY - planoY;
    const r1x = dirX + planoX;
    const r1y = dirY + planoY;
    for (let y = 0; y < ALTURA; y += 1) {
      const dy = y - ALTURA / 2;
      const chao = dy > 0;
      const abs = Math.abs(dy) || 0.5;
      const rowDist = (ALTURA * 0.5) / abs;
      const passoX = (rowDist * (r1x - r0x)) / LARGURA;
      const passoY = (rowDist * (r1y - r0y)) / LARGURA;
      let fx = p.x + rowDist * r0x;
      let fy = p.y + rowDist * r0y;
      const perto = clamp(1 - rowDist / 8.5, 0, 1);
      const base = chao
        ? 0.07 + 0.72 * perto
        : 0.035 + 0.46 * perto;
      const linha = y * LARGURA * 4;
      for (let x = 0; x < LARGURA; x += 1) {
        const tx = Math.floor(fx * TEX * TEX_ESCALA) & (TEX - 1);
        const ty = Math.floor(fy * TEX * TEX_ESCALA) & (TEX - 1);
        const ti = (ty * TEX + tx) * 4;
        const feixe = 0.82 + 0.2 * (1 - Math.abs(x - LARGURA / 2) / (LARGURA / 2));
        const luz = base * feixe;
        const o = linha + x * 4;
        dados[o] = PEDRA_PIXELS[ti] * luz;
        dados[o + 1] = PEDRA_PIXELS[ti + 1] * luz;
        dados[o + 2] = PEDRA_PIXELS[ti + 2] * luz;
        dados[o + 3] = 255;
        fx += passoX;
        fy += passoY;
      }
    }
    ctx.putImageData(fundo, 0, 0);
  }

  function desenhar() {
    const p = estado.player;
    const dirX = Math.cos(p.dir);
    const dirY = Math.sin(p.dir);
    const planoX = -dirY * PLANO;
    const planoY = dirX * PLANO;

    desenharFundo(p, dirX, dirY, planoX, planoY);

    for (let x = 0; x < LARGURA; x += 1) {
      const camera = (2 * x) / LARGURA - 1;
      const rx = dirX + planoX * camera;
      const ry = dirY + planoY * camera;
      let mapX = Math.floor(p.x);
      let mapY = Math.floor(p.y);
      const deltaX = Math.abs(1 / (rx || 0.00001));
      const deltaY = Math.abs(1 / (ry || 0.00001));
      const passoX = rx < 0 ? -1 : 1;
      const passoY = ry < 0 ? -1 : 1;
      let ladoX = rx < 0 ? (p.x - mapX) * deltaX : (mapX + 1 - p.x) * deltaX;
      let ladoY = ry < 0 ? (p.y - mapY) * deltaY : (mapY + 1 - p.y) * deltaY;
      let lado = 0;
      let tipo = 1;
      let seguro = 0;
      while (seguro < 80) {
        seguro += 1;
        if (ladoX < ladoY) {
          ladoX += deltaX;
          mapX += passoX;
          lado = 0;
        } else {
          ladoY += deltaY;
          mapY += passoY;
          lado = 1;
        }
        if (!dentroMapa(mapX, mapY)) { tipo = 1; break; }
        if (estado.mapa.g[mapY][mapX] === 1) { tipo = 1; break; }
      }
      const dist = Math.max(0.05, lado === 0 ? ladoX - deltaX : ladoY - deltaY);
      zbuffer[x] = dist;
      const altura = Math.floor(ALTURA / dist);
      const inicio = Math.floor(ALTURA / 2 - altura / 2);
      const fin = inicio + altura;
      const tex = TEXTURAS[tipo] || PEDRA;
      let texX = lado === 0 ? p.y + dist * ry : p.x + dist * rx;
      texX -= Math.floor(texX);
      let col = Math.floor(texX * TEX);
      if ((lado === 0 && rx > 0) || (lado === 1 && ry < 0)) col = TEX - 1 - col;
      ctx.drawImage(tex, col, 0, 1, TEX, x, inicio, 1, altura);

      const feixe = clamp(1 - Math.abs(camera) * 0.62, 0.28, 1);
      const perto = clamp(1 - dist / 9, 0, 1);
      const luz = clamp(0.04 + 0.9 * perto * feixe, 0, 0.9);
      ctx.fillStyle = `rgba(2,2,2,${(1 - luz).toFixed(3)})`;
      ctx.fillRect(x, inicio, 1, altura);
      // Evita que a coluna ultrapasse o canvas em distâncias muito curtas.
      if (fin < 0 || inicio > ALTURA) zbuffer[x] = Infinity;
    }

    desenharSprites();
    // Vinheta e granulação de vídeo.
    const grad = ctx.createRadialGradient(LARGURA / 2, ALTURA / 2, 24, LARGURA / 2, ALTURA / 2, LARGURA * 0.68);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.58, "rgba(0,0,0,.06)");
    grad.addColorStop(1, "rgba(0,0,0,.7)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    if (estado.ele.ativo && distancia(estado.player, estado.ele) < 4) {
      ctx.fillStyle = `rgba(120,20,15,${0.03 + Math.random() * 0.04})`;
      ctx.fillRect(0, 0, LARGURA, ALTURA);
    }
  }

  function projetar(x, y) {
    const p = estado.player;
    const sx = x - p.x;
    const sy = y - p.y;
    const dirX = Math.cos(p.dir);
    const dirY = Math.sin(p.dir);
    const planoX = -dirY * PLANO;
    const planoY = dirX * PLANO;
    const inv = 1 / (planoX * dirY - dirX * planoY);
    const tx = inv * (dirY * sx - dirX * sy);
    const ty = inv * (-planoY * sx + planoX * sy);
    if (ty <= 0.12) return null;
    const tela = (LARGURA / 2) * (1 + tx / ty);
    return { tela, dist: ty, tamanho: ALTURA / ty };
  }

  function desenharSprites() {
    const lista = [];
    for (const s of estado.mapa.estacoes) {
      const pr = projetar(s.x + 0.5, s.y + 0.5);
      if (pr && pr.tela > -80 && pr.tela < LARGURA + 80 && pr.dist < 11) {
        lista.push({ ...pr, tipo: "estacao", s });
      }
    }
    const saida = projetar(estado.mapa.saida.x + 0.5, estado.mapa.saida.y + 0.5);
    if (saida && saida.tela > -80 && saida.tela < LARGURA + 80 && saida.dist < 12) {
      lista.push({ ...saida, tipo: "saida" });
    }
    const sala = projetar(SALA_LIVRARIA.x + 0.5, SALA_LIVRARIA.y + 0.5);
    if (sala && sala.tela > -80 && sala.tela < LARGURA + 80 && sala.dist < 12) {
      lista.push({ ...sala, tipo: "sala" });
    }
    for (const livro of estado.mapa.livros || []) {
      if (estado.livrosColetados.has(livro.id)) continue;
      const pr = projetar(livro.x + 0.5, livro.y + 0.5);
      if (pr && pr.tela > -40 && pr.tela < LARGURA + 40 && pr.dist < 9) {
        lista.push({ ...pr, tipo: "livro", livro });
      }
    }
    if (PORTA_TRANCADA) {
      const pr = projetar(PORTA_TRANCADA.x + 0.5, PORTA_TRANCADA.y + 0.5);
      if (pr && pr.tela > -80 && pr.tela < LARGURA + 80 && pr.dist < 12) {
        lista.push({ ...pr, tipo: "portaTrancada" });
      }
    }
    if (estado.ele.ativo) {
      const pr = projetar(estado.ele.x, estado.ele.y);
      if (pr && pr.tela > -120 && pr.tela < LARGURA + 120 && pr.dist < 14) {
        lista.push({ ...pr, tipo: "ele" });
      }
    }
    lista.sort((a, b) => b.dist - a.dist);
    for (const item of lista) {
      const col = Math.floor(item.tela);
      if (col < 0 || col >= LARGURA || item.dist > zbuffer[col] + 0.15) continue;
      if (item.tipo === "estacao") desenharEstacao(item);
      if (item.tipo === "saida") desenharSaida(item);
      if (item.tipo === "sala") desenharSala(item);
      if (item.tipo === "livro") desenharLivro(item);
      if (item.tipo === "portaTrancada") desenharPortaTrancada(item);
      if (item.tipo === "ele") desenharEle(item);
    }
  }

  function desenharSala(item) {
    const { tela, tamanho } = item;
    const largura = Math.max(18, tamanho * 0.55);
    const altura = Math.max(30, tamanho * 0.98);
    const x = tela - largura / 2;
    const y = ALTURA / 2 + tamanho * 0.22 - altura / 2;
    ctx.fillStyle = "rgba(16,11,8,.94)";
    ctx.fillRect(x, y, largura, altura);
    ctx.strokeStyle = "rgba(120,86,52,.85)";
    ctx.lineWidth = Math.max(1, tamanho * 0.02);
    ctx.strokeRect(x, y, largura, altura);
    ctx.fillStyle = "rgba(196,154,87,.22)";
    ctx.fillRect(x + largura * 0.18, y + altura * 0.12, largura * 0.64, altura * 0.04);
    ctx.fillStyle = "rgba(196,154,87,.45)";
    ctx.font = `${Math.max(5, tamanho * 0.06)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText("LIVRARIA", tela, y + altura * 0.53);
    ctx.fillStyle = "rgba(196,154,87,.7)";
    ctx.beginPath();
    ctx.arc(tela, y + altura * 0.82, Math.max(1.5, tamanho * 0.018), 0, Math.PI * 2);
    ctx.fill();
  }

  function desenharLivro(item) {
    const { tela, dist, tamanho, livro } = item;
    const w = Math.max(8, tamanho * 0.2);
    const h = Math.max(12, tamanho * 0.3);
    const x = tela - w / 2;
    const y = ALTURA / 2 + tamanho * 0.16 - h / 2;
    const brilho = ctx.createRadialGradient(tela, y + h / 2, 1, tela, y + h / 2, w * 2.2);
    brilho.addColorStop(0, "rgba(218,190,128,.30)");
    brilho.addColorStop(1, "rgba(218,190,128,0)");
    ctx.fillStyle = brilho;
    ctx.fillRect(tela - w * 2.2, y - h, w * 4.4, h * 3);
    ctx.fillStyle = livro.cor || "#6f3a2c";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(231,211,168,.75)";
    ctx.fillRect(x + w * 0.18, y + h * 0.15, w * 0.64, Math.max(1, h * 0.07));
    ctx.fillStyle = "rgba(9,7,5,.75)";
    ctx.fillRect(x + w * 0.18, y + h * 0.42, w * 0.64, Math.max(1, h * 0.05));
    ctx.fillStyle = "rgba(231,211,168,.85)";
    ctx.font = `${Math.max(5, tamanho * 0.055)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText("LIVRO", tela, y + h * 0.82);
    if (dist < 4) {
      ctx.fillStyle = "rgba(231,211,168,.5)";
      ctx.font = `${Math.max(5, tamanho * 0.05)}px monospace`;
      ctx.fillText(livro.carimbo, tela, y - h * 0.15);
    }
  }

  function desenharPortaTrancada(item) {
    const { tela, tamanho } = item;
    const largura = Math.max(20, tamanho * 0.58);
    const altura = Math.max(34, tamanho * 1.05);
    const x = tela - largura / 2;
    const y = ALTURA / 2 + tamanho * 0.25 - altura / 2;
    ctx.fillStyle = "rgba(10,7,5,.96)";
    ctx.fillRect(x, y, largura, altura);
    ctx.strokeStyle = "rgba(107,50,35,.85)";
    ctx.lineWidth = Math.max(1, tamanho * 0.02);
    ctx.strokeRect(x, y, largura, altura);
    ctx.fillStyle = "rgba(142,47,42,.28)";
    ctx.fillRect(x + largura * 0.18, y + altura * 0.12, largura * 0.64, altura * 0.72);
    ctx.strokeStyle = "rgba(196,154,87,.7)";
    ctx.beginPath();
    ctx.arc(x + largura * 0.78, y + altura * 0.52, Math.max(1.4, largura * 0.045), 0, Math.PI * 2);
    ctx.stroke();
    if (!estado.portaAberta) {
      ctx.fillStyle = "rgba(196,154,87,.75)";
      ctx.font = `${Math.max(5, tamanho * 0.055)}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText("TRANCADA", tela, y + altura * 0.9);
    } else {
      ctx.fillStyle = "rgba(127,154,122,.65)";
      ctx.fillRect(x + largura * 0.4, y + altura * 0.1, largura * 0.2, altura * 0.8);
    }
  }

  function desenharEstacao(item) {
    const { s, tela, dist, tamanho } = item;
    const resolvida = Boolean(estado.resolvidas[s.n]);
    const largura = Math.max(10, tamanho * 0.34);
    const altura = Math.max(16, tamanho * 0.58);
    const x = tela - largura / 2;
    const y = ALTURA / 2 + tamanho * 0.1 - altura / 2;
    const cor = resolvida ? "127,154,122" : "196,154,87";
    const brilho = ctx.createRadialGradient(tela, y + altura / 2, 2, tela, y + altura / 2, largura * 1.6);
    brilho.addColorStop(0, `rgba(${cor},.24)`);
    brilho.addColorStop(1, `rgba(${cor},0)`);
    ctx.fillStyle = brilho;
    ctx.fillRect(tela - largura * 1.8, y - altura * 0.5, largura * 3.6, altura * 2.2);
    ctx.fillStyle = "rgba(8,7,6,.88)";
    ctx.fillRect(x, y, largura, altura);
    ctx.strokeStyle = `rgba(${cor},.8)`;
    ctx.lineWidth = Math.max(1, tamanho * 0.012);
    ctx.strokeRect(x, y, largura, altura);
    ctx.fillStyle = `rgba(${cor},.8)`;
    const pulso = 0.45 + Math.sin(estado.tempo * 3 + s.n) * 0.22;
    ctx.fillRect(x + largura * 0.2, y + altura * 0.2, largura * 0.6, Math.max(1, altura * 0.06));
    ctx.fillStyle = `rgba(${cor},${pulso.toFixed(2)})`;
    ctx.fillRect(x + largura * 0.2, y + altura * 0.45, largura * 0.6, Math.max(1, altura * 0.04));
    if (resolvida) {
      ctx.fillStyle = "rgba(127,154,122,.75)";
      ctx.fillRect(x + largura * 0.35, y + altura * 0.72, largura * 0.3, Math.max(1, altura * 0.04));
    }
  }

  function desenharSaida(item) {
    const { tela, dist, tamanho } = item;
    const largura = Math.max(14, tamanho * 0.52);
    const altura = Math.max(24, tamanho * 0.9);
    const x = tela - largura / 2;
    const y = ALTURA / 2 + tamanho * 0.15 - altura / 2;
    const aberta = tudoResolvido();
    ctx.fillStyle = "rgba(3,3,3,.86)";
    ctx.fillRect(x, y, largura, altura);
    ctx.strokeStyle = aberta ? "rgba(196,154,87,.9)" : "rgba(142,47,42,.6)";
    ctx.lineWidth = Math.max(1, tamanho * 0.02);
    ctx.strokeRect(x, y, largura, altura);
    ctx.fillStyle = aberta ? "rgba(196,154,87,.4)" : "rgba(142,47,42,.18)";
    ctx.fillRect(x + largura * 0.2, y + altura * 0.2, largura * 0.6, altura * 0.6);
    if (!aberta) {
      ctx.strokeStyle = "rgba(142,47,42,.5)";
      ctx.beginPath();
      ctx.moveTo(x + largura * 0.25, y + altura * 0.25);
      ctx.lineTo(x + largura * 0.75, y + altura * 0.75);
      ctx.moveTo(x + largura * 0.75, y + altura * 0.25);
      ctx.lineTo(x + largura * 0.25, y + altura * 0.75);
      ctx.stroke();
    }
  }

  function desenharEle(item) {
    const { tela, dist, tamanho } = item;
    const w = Math.max(24, tamanho * 0.62);
    const h = Math.max(52, tamanho * 1.12);
    const tremor = dist < 4.5 ? (Math.random() - 0.5) * (4.5 - dist) * 0.55 : 0;
    const balanco = Math.sin(estado.tempo * 1.35) * w * 0.014;
    const x = tela + tremor + balanco;
    const base = ALTURA / 2 + tamanho * 0.30;
    ctx.save();
    ctx.translate(x, base);

    // A luz vermelha atrás dele é o que separa a silhueta da parede.
    if (dist < 10) {
      const aura = ctx.createRadialGradient(0, -h * 0.46, w * 0.1, 0, -h * 0.46, w * 1.15);
      aura.addColorStop(0, `rgba(112,24,20,${clamp(0.24 - dist * 0.018, 0.03, 0.22).toFixed(3)})`);
      aura.addColorStop(0.55, "rgba(90,18,16,.07)");
      aura.addColorStop(1, "rgba(90,18,16,0)");
      ctx.fillStyle = aura;
      ctx.fillRect(-w * 1.2, -h * 1.05, w * 2.4, h * 1.15);
    }

    // Painéis laterais com olhos, como reflexos que não deveriam estar ali.
    if (dist < 8.5) {
      const alfa = clamp(1 - dist / 10, 0.15, 0.65);
      ctx.save();
      ctx.globalAlpha = alfa;
      ctx.fillStyle = "rgba(0,0,0,.72)";
      ctx.fillRect(-w * 1.02, -h * 0.63, w * 0.29, h * 0.42);
      ctx.fillRect(w * 0.73, -h * 0.55, w * 0.27, h * 0.36);
      for (const [px, py] of [[-w * 0.89, -h * 0.50], [-w * 0.89, -h * 0.32], [w * 0.87, -h * 0.42], [w * 0.87, -h * 0.22]]) {
        ctx.beginPath();
        ctx.ellipse(px, py, w * 0.07, w * 0.035, -0.22, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(221,207,199,.78)";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(px + w * 0.018, py, w * 0.022, w * 0.03, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(25,4,4,.9)";
        ctx.fill();
      }
      ctx.restore();
    }

    // Corpo: casaco largo, sem braços, com ombros que engolem o corredor.
    ctx.fillStyle = "#030202";
    ctx.beginPath();
    ctx.moveTo(-w * 0.52, 0);
    ctx.quadraticCurveTo(-w * 0.60, -h * 0.16, -w * 0.53, -h * 0.30);
    ctx.quadraticCurveTo(-w * 0.48, -h * 0.40, -w * 0.24, -h * 0.44);
    ctx.quadraticCurveTo(-w * 0.10, -h * 0.47, 0, -h * 0.47);
    ctx.quadraticCurveTo(w * 0.10, -h * 0.47, w * 0.24, -h * 0.44);
    ctx.quadraticCurveTo(w * 0.48, -h * 0.40, w * 0.53, -h * 0.30);
    ctx.quadraticCurveTo(w * 0.60, -h * 0.16, w * 0.52, 0);
    ctx.quadraticCurveTo(w * 0.22, h * 0.045, 0, h * 0.05);
    ctx.quadraticCurveTo(-w * 0.22, h * 0.045, -w * 0.52, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(145,111,82,.20)";
    ctx.lineWidth = Math.max(0.8, w * 0.012);
    ctx.stroke();

    // Uma luz de contorno mínima impede que a figura se dissolva na parede.
    ctx.strokeStyle = "rgba(150,111,74,.34)";
    ctx.lineWidth = Math.max(0.8, w * 0.014);
    ctx.beginPath();
    ctx.moveTo(-w * 0.51, -h * 0.02);
    ctx.quadraticCurveTo(-w * 0.58, -h * 0.17, -w * 0.50, -h * 0.29);
    ctx.quadraticCurveTo(-w * 0.44, -h * 0.39, -w * 0.22, -h * 0.43);
    ctx.moveTo(w * 0.50, -h * 0.29);
    ctx.quadraticCurveTo(w * 0.44, -h * 0.39, w * 0.22, -h * 0.43);
    ctx.stroke();

    // Lapelas e dobras do casaco: quase invisíveis, mas dão volume.
    ctx.strokeStyle = "rgba(121,91,69,.16)";
    ctx.lineWidth = Math.max(0.7, w * 0.009);
    ctx.beginPath();
    ctx.moveTo(-w * 0.20, -h * 0.40);
    ctx.lineTo(-w * 0.05, -h * 0.11);
    ctx.lineTo(-w * 0.17, h * 0.02);
    ctx.moveTo(w * 0.20, -h * 0.40);
    ctx.lineTo(w * 0.05, -h * 0.11);
    ctx.lineTo(w * 0.17, h * 0.02);
    ctx.moveTo(-w * 0.40, -h * 0.23);
    ctx.quadraticCurveTo(-w * 0.30, -h * 0.06, -w * 0.27, h * 0.01);
    ctx.moveTo(w * 0.40, -h * 0.23);
    ctx.quadraticCurveTo(w * 0.30, -h * 0.06, w * 0.27, h * 0.01);
    ctx.stroke();

    // Cabeça / vazio sob a aba.
    ctx.fillStyle = "#020101";
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.51, w * 0.19, h * 0.115, 0, 0, Math.PI * 2);
    ctx.fill();

    // Aba do chapéu: caída à esquerda, ponta levantada à direita.
    ctx.fillStyle = "#020101";
    ctx.beginPath();
    ctx.moveTo(-w * 0.86, -h * 0.54);
    ctx.quadraticCurveTo(-w * 0.55, -h * 0.585, -w * 0.22, -h * 0.575);
    ctx.quadraticCurveTo(w * 0.06, -h * 0.57, w * 0.42, -h * 0.60);
    ctx.quadraticCurveTo(w * 0.74, -h * 0.64, w * 0.79, -h * 0.66);
    ctx.lineTo(w * 0.98, -h * 0.86);
    ctx.quadraticCurveTo(w * 0.86, -h * 0.77, w * 0.72, -h * 0.64);
    ctx.quadraticCurveTo(w * 0.42, -h * 0.585, w * 0.08, -h * 0.575);
    ctx.quadraticCurveTo(-w * 0.30, -h * 0.565, -w * 0.58, -h * 0.555);
    ctx.quadraticCurveTo(-w * 0.74, -h * 0.55, -w * 0.86, -h * 0.51);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(130,97,70,.32)";
    ctx.lineWidth = Math.max(0.8, w * 0.011);
    ctx.stroke();

    // Copa do chapéu, levemente inclinada.
    ctx.fillStyle = "#020101";
    ctx.beginPath();
    ctx.moveTo(-w * 0.28, -h * 0.585);
    ctx.lineTo(-w * 0.24, -h * 0.84);
    ctx.quadraticCurveTo(-w * 0.05, -h * 0.90, w * 0.16, -h * 0.86);
    ctx.lineTo(w * 0.25, -h * 0.585);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(130,97,70,.22)";
    ctx.lineWidth = Math.max(0.7, w * 0.009);
    ctx.stroke();

    // Fita do chapéu: o único ponto de cor quente no corpo.
    ctx.fillStyle = "rgba(102,28,24,.82)";
    ctx.fillRect(-w * 0.235, -h * 0.64, w * 0.46, Math.max(1.5, h * 0.018));

    // Olhos: esclera pálida, íris vermelha e pupila.
    const olho = clamp(1 - dist / 14, 0.35, 1);
    for (const lado of [-1, 1]) {
      const ox = lado * w * 0.145;
      const oy = -h * 0.53;
      ctx.save();
      ctx.shadowColor = "rgba(190,42,32,.7)";
      ctx.shadowBlur = Math.max(2, w * 0.07);
      ctx.fillStyle = `rgba(230,219,210,${(0.82 * olho).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(ox, oy, w * 0.092, Math.max(1.8, w * 0.034), lado * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(151,35,27,${(0.95 * olho).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(ox + lado * w * 0.008, oy + w * 0.002, w * 0.034, Math.max(1.2, w * 0.025), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#140303";
      ctx.beginPath();
      ctx.ellipse(ox + lado * w * 0.01, oy + w * 0.003, w * 0.014, Math.max(0.9, w * 0.017), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Fumaça / dobras que escorrem da aba direita.
    ctx.save();
    ctx.globalAlpha = clamp(0.7 - dist * 0.035, 0.2, 0.7);
    ctx.strokeStyle = "rgba(17,13,12,.9)";
    ctx.lineWidth = Math.max(1, w * 0.026);
    for (let i = 0; i < 4; i += 1) {
      const desloc = i * w * 0.075;
      const fase = estado.tempo * (0.8 + i * 0.12) + i;
      ctx.beginPath();
      ctx.moveTo(w * 0.40 + desloc * 0.3, -h * 0.62 + i * h * 0.035);
      ctx.bezierCurveTo(
        w * 0.62 + Math.sin(fase) * w * 0.05, -h * 0.52,
        w * 0.50 + Math.cos(fase) * w * 0.08, -h * 0.36,
        w * 0.70 + Math.sin(fase * 1.2) * w * 0.05, -h * 0.22 + i * h * 0.045,
      );
      ctx.stroke();
    }
    ctx.restore();

    // Marcas verticais de corrosão no casaco.
    ctx.strokeStyle = "rgba(82,54,45,.16)";
    ctx.lineWidth = Math.max(0.6, w * 0.007);
    for (let i = 0; i < 3; i += 1) {
      const px = -w * 0.28 + i * w * 0.23;
      ctx.beginPath();
      ctx.moveTo(px, -h * 0.31 + i * h * 0.02);
      ctx.lineTo(px + w * 0.025, -h * 0.05);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ───────────────────────── interação ───────────────────────── */

  function estacaoPerto() {
    let melhor = null;
    let dMelhor = 2.1;
    for (const s of estado.mapa.estacoes) {
      const d = Math.hypot(estado.player.x - (s.x + 0.5), estado.player.y - (s.y + 0.5));
      if (d < dMelhor) {
        dMelhor = d;
        melhor = s;
      }
    }
    return melhor;
  }

  function livroPerto() {
    let melhor = null;
    let dMelhor = 1.9;
    for (const livro of estado.mapa.livros || []) {
      if (estado.livrosColetados.has(livro.id)) continue;
      const d = Math.hypot(estado.player.x - (livro.x + 0.5), estado.player.y - (livro.y + 0.5));
      if (d >= dMelhor) continue;
      if (!semParede(estado.player.x, estado.player.y, livro.x + 0.5, livro.y + 0.5)) continue;
      dMelhor = d;
      melhor = livro;
    }
    return melhor;
  }

  function salaPerto() {
    return Math.hypot(estado.player.x - (SALA_LIVRARIA.x + 0.5), estado.player.y - (SALA_LIVRARIA.y + 0.5)) < 2.1;
  }

  function portaTrancadaPerto() {
    if (!PORTA_TRANCADA || estado.portaAberta) return false;
    return Math.hypot(estado.player.x - (PORTA_TRANCADA.x + 0.5), estado.player.y - (PORTA_TRANCADA.y + 0.5)) < 2.1;
  }

  function saidaPerto() {
    const s = estado.mapa.saida;
    return Math.hypot(estado.player.x - (s.x + 0.5), estado.player.y - (s.y + 0.5)) < 2.1;
  }

  function atualizarPrompt() {
    if (!estado.iniciado || estado.puzzleAberto || estado.mapaAberto || estado.salaAberta || estado.final || estado.morto) {
      $("#prompt").hidden = true;
      return;
    }
    const livro = livroPerto();
    const perto = estacaoPerto();
    estado.estacaoPerto = perto;
    estado.livroPerto = livro;
    estado.salaPerto = salaPerto();
    estado.portaTrancadaPerto = portaTrancadaPerto();
    estado.saidaPerto = saidaPerto();
    if (livro) {
      $("#prompt").hidden = false;
      $("#prompt-txt").textContent = `pegar livro ${estado.livrosColetados.size + 1}/6`;
      return;
    }
    if (estado.salaPerto) {
      $("#prompt").hidden = false;
      $("#prompt-txt").textContent = "entrar na Livraria";
      return;
    }
    if (estado.portaTrancadaPerto) {
      $("#prompt").hidden = false;
      $("#prompt-txt").textContent = estado.chave ? "abrir a porta com a chave" : "porta trancada — falta uma chave";
      return;
    }
    if (perto) {
      $("#prompt").hidden = false;
      $("#prompt-txt").textContent = estado.resolvidas[perto.n]
        ? `prova ${String(perto.n).padStart(2, "0")} já registrada`
        : `examinar prova ${String(perto.n).padStart(2, "0")}`;
      return;
    }
    if (estado.saidaPerto) {
      $("#prompt").hidden = false;
      $("#prompt-txt").textContent = tudoResolvido() ? "atravessar a saída" : "saída lacrada — faltam provas";
      return;
    }
    $("#prompt").hidden = true;
  }

  function interagir() {
    if (!estado.iniciado || estado.puzzleAberto || estado.mapaAberto || estado.salaAberta || estado.final || estado.morto) return;
    const livro = livroPerto();
    if (livro) {
      pegarLivro(livro);
      return;
    }
    if (salaPerto()) {
      abrirLivraria();
      return;
    }
    if (portaTrancadaPerto()) {
      tentarPortaTrancada();
      return;
    }
    const perto = estacaoPerto();
    if (perto) {
      abrirProva(perto);
      return;
    }
    if (saidaPerto()) {
      if (tudoResolvido()) {
        abrirFinal();
      } else {
        toast(`A saída está lacrada. Faltam ${6 - totalResolvidas()} provas.`);
        ruido(0.2, 0.06, 300);
      }
    }
  }

  function pegarLivro(livro) {
    if (estado.livrosColetados.has(livro.id)) return;
    estado.livrosColetados.add(livro.id);
    if (!estado.livrariaSlots.includes(livro.id) && estado.livrariaSlots.length >= 6) {
      estado.livrariaSlots = [];
    }
    salvarProgresso();
    atualizarHud();
    toast(`LIVRO ${estado.livrosColetados.size}/6: ${livro.titulo} — ${livro.autor}, ${livro.ano}. Carimbo ${livro.carimbo}.`, 5200);
    legenda(`<b>LIVRO</b> ${livro.titulo} · ${livro.autor} · carimbo ${livro.carimbo}`, 5200);
    ruido(0.12, 0.05, 900);
    nota(420 + estado.livrosColetados.size * 35, 0, 0.18, 0.025, "triangle");
  }

  function tentarPortaTrancada() {
    if (estado.portaAberta) {
      toast("A porta já está aberta.");
      return;
    }
    if (!estado.chave) {
      toast("A fechadura está enferrujada. Falta uma chave.");
      ruido(0.2, 0.06, 250);
      return;
    }
    estado.portaAberta = true;
    estado.cacadaIniciada = false;
    estado.ele.ativo = false;
    pararCaca(false);
    salvarProgresso();
    atualizarHud();
    toast("A chave cede. A porta se abre para um corredor sem luz.", 6000);
    legenda("Atrás da porta, o ar está parado. Alguma coisa espera.", 6000);
    nota(92, 0, 1.6, 0.06, "sawtooth");
  }

  function toast(texto, ms = 3200) {
    const el = $("#toast");
    el.textContent = texto;
    el.dataset.on = "1";
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { el.dataset.on = "0"; }, ms);
  }

  /* ───────────────────────── livraria ───────────────────────── */

  function livroPorId(id) {
    return LIVROS.find((l) => l.id === id) || null;
  }

  function ordemDaEstante() {
    return estado.livrariaSlots.map((id) => livroPorId(id)).filter(Boolean);
  }

  function estanteCorreta() {
    return estado.livrariaSlots.length === 6 &&
      estado.livrariaSlots.every((id, i) => id === ORDEM_LIVROS[i]);
  }

  function abrirLivraria() {
    if (estado.salaAberta) return;
    estado.salaAberta = true;
    estado.chaves.clear();
    if (audio.caca.source) pararCaca(false);
    $("#livraria").hidden = false;
    $("#prompt").hidden = true;
    document.body.classList.add("sem-scroll");
    renderLivraria();
    setTimeout(() => $("#livraria-sair")?.focus(), 30);
  }

  function renderLivraria() {
    if (!estado.salaAberta) return;
    const slots = $("#livraria-slots");
    const lista = $("#livraria-lista");
    slots.replaceChildren();
    for (let i = 0; i < 6; i += 1) {
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.slot = String(i);
      const numero = document.createElement("span");
      numero.className = "slot__numero";
      numero.textContent = String(i + 1);
      slot.append(numero);
      const id = estado.livrariaSlots[i];
      const livro = id ? livroPorId(id) : null;
      if (livro) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "slot__livro";
        botao.title = "Retirar da estante";
        botao.textContent = `${livro.autor} · ${livro.carimbo}`;
        botao.addEventListener("click", () => {
          if (estado.cofreAberto) return;
          estado.livrariaSlots.splice(i, 1);
          salvarProgresso();
          renderLivraria();
        });
        slot.append(botao);
      } else {
        const vazio = document.createElement("span");
        vazio.className = "slot__vazio";
        vazio.textContent = "—";
        slot.append(vazio);
      }
      slots.append(slot);
    }

    lista.replaceChildren();
    const fora = LIVROS
      .filter((l) => estado.livrosColetados.has(l.id) && !estado.livrariaSlots.includes(l.id))
      .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
    if (!fora.length) {
      const p = document.createElement("p");
      p.className = "livraria__vazio";
      p.textContent = estado.livrosColetados.size < 6
        ? "A mesa está vazia. Encontre os livros no labirinto."
        : "Todos os livros estão na estante.";
      lista.append(p);
    }
    for (const livro of fora) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "livro-card";
      botao.disabled = estado.cofreAberto || estado.livrariaSlots.length >= 6;
      const titulo = document.createElement("b");
      titulo.textContent = livro.titulo;
      const dados = document.createElement("span");
      dados.textContent = `${livro.autor} · ${livro.ano}`;
      const carimbo = document.createElement("em");
      carimbo.textContent = `carimbo ${livro.carimbo}`;
      botao.append(titulo, dados, carimbo);
      botao.addEventListener("click", () => {
        if (estado.cofreAberto || estado.livrariaSlots.length >= 6) return;
        estado.livrariaSlots.push(livro.id);
        salvarProgresso();
        renderLivraria();
      });
      lista.append(botao);
    }

    $("#livraria-contador").textContent = `${estado.livrariaSlots.length}/6`;
    $("#livraria-mesa-contador").textContent = `${estado.livrosColetados.size}/6`;
    const status = $("#livraria-status");
    if (estado.cofreAberto) {
      status.textContent = "Sequência aceita. O cofre está aberto.";
    } else if (estado.livrariaSlots.length < 6) {
      status.textContent = `Faltam ${6 - estado.livrariaSlots.length} livros na estante.`;
    } else if (estanteCorreta()) {
      status.textContent = `A estante fecha a sequência: ${ordemDaEstante().map((l) => l.carimbo).join(" · ")}.`;
    } else {
      status.textContent = "A estante recusa esta ordem. Releia os sobrenomes.";
    }
    const cofre = $("#livraria-cofre");
    cofre.disabled = estado.cofreAberto || !estanteCorreta();
    cofre.textContent = estado.cofreAberto ? "COFRE ABERTO" : "ABRIR COFRE";
    $("#livraria-cofre-status").textContent = estado.cofreAberto
      ? "Dentro há uma chave enferrujada."
      : "A fechadura espera a sequência de seis carimbos.";
    $("#livraria-chave").hidden = !estado.cofreAberto;
    atualizarHud();
  }

  function abrirCofre() {
    if (estado.cofreAberto || !estanteCorreta()) return;
    estado.cofreAberto = true;
    estado.chave = true;
    salvarProgresso();
    atualizarHud();
    renderLivraria();
    toast("O cofre abriu. Você pegou a chave enferrujada.", 5200);
    legenda("A chave é fria. A porta trancada fica em algum lugar do labirinto.", 5200);
    ruido(0.25, 0.1, 420);
    nota(196, 0, 0.9, 0.045, "triangle");
    nota(261.63, 0.18, 1.2, 0.035, "sine");
  }

  function fecharLivraria() {
    if (!estado.salaAberta) return;
    estado.salaAberta = false;
    $("#livraria").hidden = true;
    document.body.classList.remove("sem-scroll");
    estado.chaves.clear();
    atualizarHud();
    if (estado.chave && !estado.portaAberta) {
      iniciarCacada();
      toast("A chave saiu da sala. Ele sentiu.", 4200);
    } else {
      toast("Você voltou ao labirinto.", 2600);
    }
    setTimeout(() => canvas.focus?.({ preventScroll: true }), 60);
  }

  function iniciarCacada() {
    if (!estado.chave || estado.portaAberta || estado.final) return;
    estado.cacadaIniciada = true;
    salvarProgresso();
    if (!estado.ele.ativo) ativarEle();
    else iniciarCaca();
    if (audio.ctx) {
      clearTimeout(audio.coracaoTimer);
      heartbeat();
    }
  }

  function atualizarMenuTrilha() {
    const botao = $("#menu-musica");
    if (!botao) return;
    botao.textContent = estado.trilha
      ? (trilha.tocando ? "TRILHA: TOCANDO" : "TRILHA: TOQUE")
      : "TOCAR TRILHA";
  }

  /* ───────────────────────── puzzles ───────────────────────── */

  let provaAtual = null;

  function abrirProva(estacao) {
    const meta = ESTACOES[estacao.n - 1];
    if (!meta) {
      toast("Esta prova não está no arquivo.");
      return;
    }
    const prova = { ...estacao, ...meta, n: estacao.n };
    provaAtual = prova;
    estado.puzzleAberto = true;
    estado.qrSelecionado = null;
    estado.qrResolvido = false;
    estado.qrOrdem = [2, 0, 3, 1];
    $("#pz-tag").textContent = `PROVA ${String(prova.n).padStart(2, "0")} / ${prova.id}`;
    $("#pz-titulo").textContent = prova.titulo;
    $("#pz-intro").textContent = prova.intro;
    $("#pz-corpo").innerHTML = prova.corpo();
    $("#pz-campos").innerHTML = prova.campos.map((c, i) => `
      <div class="campo">
        <label for="pz-campo-${i}">${c.nome}</label>
        <input id="pz-campo-${i}" name="campo-${i}" placeholder="${c.placeholder || ""}" autocomplete="off" spellcheck="false" />
      </div>`).join("");
    $("#pz-erro").textContent = "";
    $("#pz-form").hidden = false;
    $("#puzzle").hidden = false;
    setTimeout(() => {
      $("#pz-campo-0")?.focus();
      ligarBotoesProva(prova);
    }, 30);
    document.body.classList.add("sem-scroll");
  }

  function fecharProva() {
    estado.puzzleAberto = false;
    $("#puzzle").hidden = true;
    document.body.classList.remove("sem-scroll");
    provaAtual = null;
    if (audio.ctx) audio.ctx.resume?.();
    canvas.focus?.();
  }

  function ligarBotoesProva(estacao) {
    const meta = $("#meta-btn");
    if (meta) {
      meta.addEventListener("click", () => {
        const p = $("#meta-painel");
        p.hidden = !p.hidden;
        meta.textContent = p.hidden ? "FICHA TÉCNICA" : "FECHAR FICHA";
      });
    }
    const diff = $("#diff-btn");
    if (diff) diff.addEventListener("click", mostrarDiferenca);
    const lsb = $("#lsb-btn");
    if (lsb) lsb.addEventListener("click", extrairLsb);
    if (estacao.n === 4) montarQr();
  }

  async function mostrarDiferenca() {
    const canvasDiff = $("#diff-canvas");
    if (!canvasDiff) return;
    canvasDiff.hidden = false;
    const ctxd = canvasDiff.getContext("2d");
    const [a, b] = await Promise.all([
      carregarImagem(`${ARQUIVO}captura_a.png`),
      carregarImagem(`${ARQUIVO}captura_b.png`),
    ]);
    const w = 450;
    const h = Math.round((a.height / a.width) * w);
    canvasDiff.width = w;
    canvasDiff.height = h;
    const ca = document.createElement("canvas");
    const cb = document.createElement("canvas");
    ca.width = w; ca.height = h; cb.width = w; cb.height = h;
    ca.getContext("2d").drawImage(a, 0, 0, w, h);
    cb.getContext("2d").drawImage(b, 0, 0, w, h);
    const da = ca.getContext("2d").getImageData(0, 0, w, h);
    const db = cb.getContext("2d").getImageData(0, 0, w, h);
    const out = ctxd.createImageData(w, h);
    for (let i = 0; i < da.data.length; i += 4) {
      out.data[i] = clamp(Math.abs(da.data[i] - db.data[i]) * 22, 0, 255);
      out.data[i + 1] = clamp(Math.abs(da.data[i + 1] - db.data[i + 1]) * 22, 0, 255);
      out.data[i + 2] = clamp(Math.abs(da.data[i + 2] - db.data[i + 2]) * 22, 0, 255);
      out.data[i + 3] = 255;
    }
    ctxd.putImageData(out, 0, 0);
    toast("As duas capturas se sobrepõem.");
  }

  function carregarImagem(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
  }

  async function extrairLsb() {
    const img = $("#foto-lsb");
    if (!img) return;
    const off = document.createElement("canvas");
    off.width = img.naturalWidth;
    off.height = img.naturalHeight;
    const g = off.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, off.width, off.height).data;
    const bits = [];
    for (let i = 0; i < d.length; i += 4) {
      bits.push(d[i] & 1, d[i + 1] & 1, d[i + 2] & 1);
    }
    const bytes = [];
    for (let i = 0; i + 7 < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j += 1) v = (v << 1) | bits[i + j];
      if (v === 0) break;
      bytes.push(v);
    }
    const texto = new TextDecoder("utf-8").decode(new Uint8Array(bytes)).replace(/\0/g, "");
    const saida = $("#lsb-saida");
    saida.hidden = false;
    saida.textContent = texto || "Nenhum texto legível.";
    toast("A foto não estava limpa.");
  }

  function montarQr() {
    const grade = $("#qr-grade");
    if (!grade) return;
    const desenhar = () => {
      grade.innerHTML = estado.qrOrdem.map((idx, pos) => `
        <button type="button" data-pos="${pos}" data-idx="${idx}" aria-label="fragmento ${idx + 1}">
          <img src="${ARQUIVO}qr_${idx + 1}.png" alt="Fragmento ${idx + 1} do código" />
        </button>`).join("");
      grade.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          const pos = Number(b.dataset.pos);
          if (estado.qrSelecionado == null) {
            estado.qrSelecionado = pos;
            b.dataset.sel = "1";
            return;
          }
          if (estado.qrSelecionado === pos) {
            estado.qrSelecionado = null;
            desenhar();
            return;
          }
          const tmp = estado.qrOrdem[pos];
          estado.qrOrdem[pos] = estado.qrOrdem[estado.qrSelecionado];
          estado.qrOrdem[estado.qrSelecionado] = tmp;
          estado.qrSelecionado = null;
          desenhar();
          verificarQr();
        });
      });
    };
    desenhar();
  }

  function verificarQr() {
    const ok = estado.qrOrdem.every((v, i) => v === i);
    estado.qrResolvido = ok;
    const status = $("#qr-status");
    const saida = $("#qr-saida");
    if (ok) {
      status.textContent = "O código está legível.";
      saida.hidden = false;
      saida.innerHTML = `leitor interno: <b>TUR://ARQUIVO/7714</b>`;
    } else {
      status.textContent = "";
      saida.hidden = true;
      saida.innerHTML = "";
    }
  }

  async function enviarProva(event) {
    event.preventDefault();
    if (!provaAtual) return;
    const valores = provaAtual.campos.map((_, i) => $(`#pz-campo-${i}`)?.value ?? "");
    if (provaAtual.n === 4 && !estado.qrResolvido) {
      $("#pz-erro").textContent = "O arquivo ainda não aceita este código.";
      return;
    }
    const resultado = await validarEstacao(provaAtual, valores);
    if (!resultado.ok) {
      $("#pz-erro").textContent = resultado.erro || "O arquivo recusou o registro.";
      return;
    }
    estado.resolvidas[provaAtual.n] = resultado.hashes;
    salvarProgresso();
    atualizarHud();
    const n = provaAtual.n;
    fecharProva();
    toast(`PROVA ${String(n).padStart(2, "0")} REGISTRADA.`, 3800);
    legenda("O terminal aceitou. Alguma coisa no corredor percebeu.", 3600);
    ruido(0.35, 0.07, 260);
    nota(110, 0, 1.1, 0.05, "triangle");
    if (n % 2 === 0) {
      falar(falas[Math.min(falas.length - 1, n)]);
    }
    if (tudoResolvido()) {
      setTimeout(() => {
        toast("A saída do labirinto se abriu.", 5200);
        legenda("ELE: Ainda falta o resto de você.", 5200);
      }, 900);
    }
  }

  async function validarEstacao(estacao, valores) {
    const campos = HASHES[estacao.n - 1];
    const hashes = [];
    for (let i = 0; i < campos.length; i += 1) {
      const valor = valores[i] ?? "";
      if (!valor.trim()) return { ok: false, erro: "Todos os campos precisam de uma resposta." };
      const h = await sha256Hex(norm(valor));
      if (!campos[i].h.includes(h)) {
        return { ok: false, erro: estacao.n === 6 ? `O campo ${i + 1} não confere.` : "O arquivo recusou a resposta." };
      }
      hashes.push(campos[i].k);
    }
    return { ok: true, hashes };
  }

  /* ───────────────────────── final ───────────────────────── */

  async function abrirFinal() {
    if (!tudoResolvido() || estado.final) return;
    try {
      const canonicos = [];
      for (let n = 1; n <= 6; n += 1) {
        const hs = estado.resolvidas[n];
        if (!Array.isArray(hs)) throw new Error("prova ausente");
        canonicos.push(...hs);
      }
      const keyHex = await sha256Hex(canonicos.join(":"), "RAM::ANS::");
      const key = await crypto.subtle.importKey(
        "raw",
        Uint8Array.from(keyHex.match(/.{2}/g).map((x) => parseInt(x, 16))),
        { name: "AES-GCM" },
        false,
        ["decrypt"]
      );
      const iv = Uint8Array.from(atob(RELATORIO_IV), (c) => c.charCodeAt(0));
      const ct = Uint8Array.from(atob(RELATORIO_CT), (c) => c.charCodeAt(0));
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
      const dados = JSON.parse(new TextDecoder().decode(plain));
      const linhas = [
        ["RAM-019", dados["RAM-019"].join(" · ")],
        ["RAM-020", dados["RAM-020"].join(" · ")],
        ["RAM-021", dados["RAM-021"].join(" · ")],
        ["RAM-022", dados["RAM-022"].join(" · ")],
        ["RAM-023", dados["RAM-023"].join(" · ")],
        ["RAM-024", dados["RAM-024"].join(" · ")],
      ];
      const caixa = $("#relatorio");
      caixa.replaceChildren();
      for (let i = 0; i < linhas.length; i += 1) {
        const [id, valor] = linhas[i];
        const linha = document.createElement("div");
        linha.className = "linha";
        linha.dataset.final = i === linhas.length - 1 ? "1" : "0";
        const rotulo = document.createElement("b");
        rotulo.textContent = id;
        const conteudo = document.createElement("span");
        conteudo.textContent = valor;
        linha.append(rotulo, conteudo);
        caixa.append(linha);
      }
      $("#final-nota").textContent = "O arquivo não repete. Anote antes de voltar.";
      $("#final").hidden = false;
      $("#hud").hidden = true;
      $("#touch").style.display = "none";
      estado.final = true;
      pararCaca(false);
      falar("Agora você sabe. Isso não vai te salvar.", true);
      window.parent?.postMessage({ tipo: "carlito:completo", respostas: dados }, "*");
    } catch {
      toast("O relatório não abriu. Volte e confira as seis provas.");
    }
  }

  /* ───────────────────────── mapa ───────────────────────── */

  function abrirMapa() {
    if (estado.puzzleAberto || estado.final || estado.morto) return;
    estado.mapaAberto = true;
    $("#mapa").hidden = false;
    desenharMapa();
  }

  function fecharMapa() {
    estado.mapaAberto = false;
    $("#mapa").hidden = true;
  }

  function desenharMapa() {
    const c = $("#mapa-canvas");
    const g = c.getContext("2d");
    const w = c.width;
    const h = c.height;
    g.fillStyle = "#070605";
    g.fillRect(0, 0, w, h);
    const escala = Math.min(w / COLS, (h - 34) / ROWS);
    const ox = (w - COLS * escala) / 2;
    const oy = 26 + (h - 34 - ROWS * escala) / 2;
    for (let y = 0; y < ROWS; y += 1) {
      for (let x = 0; x < COLS; x += 1) {
        const visto = estado.visitados.has(`${x},${y}`);
        if (estado.mapa.g[y][x] === 1) {
          g.fillStyle = visto ? "#3a3128" : "#0b0907";
        } else {
          g.fillStyle = visto ? "#9a8664" : "#17130f";
        }
        g.fillRect(ox + x * escala, oy + y * escala, Math.ceil(escala), Math.ceil(escala));
      }
    }
    for (const s of estado.mapa.estacoes) {
      const perto = Math.hypot(estado.player.x - (s.x + 0.5), estado.player.y - (s.y + 0.5)) < 5;
      if (!perto && !estado.resolvidas[s.n]) continue;
      g.beginPath();
      g.arc(ox + (s.x + 0.5) * escala, oy + (s.y + 0.5) * escala, Math.max(3, escala * 0.33), 0, Math.PI * 2);
      g.fillStyle = estado.resolvidas[s.n] ? "#7f9a7a" : "#c49a57";
      g.fill();
      g.fillStyle = "#0a0806";
      g.font = `${Math.max(7, escala * 0.45)}px monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(s.n), ox + (s.x + 0.5) * escala, oy + (s.y + 0.5) * escala + 0.5);
    }
    const e = estado.mapa.saida;
    g.strokeStyle = tudoResolvido() ? "#c49a57" : "#74312b";
    g.strokeRect(ox + e.x * escala + 1, oy + e.y * escala + 1, escala - 2, escala - 2);
    if (estado.visitados.has(`${SALA_LIVRARIA.x},${SALA_LIVRARIA.y}`)) {
      g.fillStyle = "#c49a57";
      g.font = `bold ${Math.max(7, escala * 0.55)}px monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("L", ox + (SALA_LIVRARIA.x + 0.5) * escala, oy + (SALA_LIVRARIA.y + 0.5) * escala);
    }
    if (PORTA_TRANCADA && (estado.visitados.has(`${PORTA_TRANCADA.x},${PORTA_TRANCADA.y}`) || estado.chave)) {
      g.strokeStyle = estado.portaAberta ? "#7f9a7a" : "#8e2f2a";
      g.lineWidth = 1.5;
      g.strokeRect(ox + PORTA_TRANCADA.x * escala + 2, oy + PORTA_TRANCADA.y * escala + 2, escala - 4, escala - 4);
      g.lineWidth = 1;
    }
    const p = estado.player;
    g.beginPath();
    g.moveTo(ox + p.x * escala, oy + p.y * escala - 6);
    g.lineTo(ox + p.x * escala - 4, oy + p.y * escala + 4);
    g.lineTo(ox + p.x * escala + 4, oy + p.y * escala + 4);
    g.closePath();
    g.fillStyle = "#d8d0c1";
    g.fill();
    g.fillStyle = "#9a9080";
    g.font = "10px monospace";
    g.textAlign = "left";
    g.fillText("PROVAS", 12, 16);
    g.fillText(`${totalResolvidas()}/6 · seta = você · L = Livraria · contorno = porta`, 70, 16);
  }

  /* ───────────────────────── loop ───────────────────────── */

  let ultimo = performance.now();
  function loop(agora) {
    const dt = Math.min(0.05, (agora - ultimo) / 1000 || 0.016);
    estado.dt = dt;
    estado.tempo += dt;
    if (estado.iniciado && !estado.puzzleAberto && !estado.mapaAberto && !estado.salaAberta && !estado.final && !estado.morto) {
      lerEntrada();
      atualizarEle(dt);
      atualizarPrompt();
    }
    if (estado.iniciado) desenhar();
    ultimo = agora;
    requestAnimationFrame(loop);
  }

  /* ───────────────────────── eventos ───────────────────────── */

  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) e.preventDefault();
    if (!estado.iniciado) return;
    if (code === "Escape") {
      if (estado.salaAberta) fecharLivraria();
      else if (estado.puzzleAberto) fecharProva();
      else if (estado.mapaAberto) fecharMapa();
      return;
    }
    if (code === "KeyM" && !estado.puzzleAberto) {
      estado.mapaAberto ? fecharMapa() : abrirMapa();
      return;
    }
    if (estado.puzzleAberto || estado.mapaAberto || estado.salaAberta || estado.final || estado.morto) return;
    if (code === "ShiftLeft" || code === "ShiftRight") {
      teclas.add("correr");
      return;
    }
    if (code === "KeyW" || code === "ArrowUp") teclas.add("f");
    if (code === "KeyS" || code === "ArrowDown") teclas.add("b");
    if (code === "KeyA") teclas.add("l");
    if (code === "KeyD") teclas.add("r");
    if (code === "ArrowLeft") teclas.add("girar_l");
    if (code === "ArrowRight") teclas.add("girar_r");
    if (code === "KeyE" || code === "Space") interagir();
  });

  window.addEventListener("keyup", (e) => {
    const code = e.code;
    if (code === "ShiftLeft" || code === "ShiftRight") teclas.delete("correr");
    if (code === "KeyW" || code === "ArrowUp") teclas.delete("f");
    if (code === "KeyS" || code === "ArrowDown") teclas.delete("b");
    if (code === "KeyA") teclas.delete("l");
    if (code === "KeyD") teclas.delete("r");
    if (code === "ArrowLeft") teclas.delete("girar_l");
    if (code === "ArrowRight") teclas.delete("girar_r");
  });

  window.addEventListener("blur", () => teclas.clear());

  canvas.addEventListener("click", () => {
    if (!estado.iniciado || estado.salaAberta) return;
    if (estado.trilha && !trilha.tocando) tentarTocarTrilha();
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
    }
  });

  document.addEventListener("mousemove", (e) => {
    if (document.pointerLockElement === canvas && estado.iniciado && !estado.mapaAberto && !estado.puzzleAberto && !estado.salaAberta) {
      estado.player.dir += e.movementX * 0.0011;
    }
  });

  $("#entrar").addEventListener("click", () => {
    iniciarAudio();
    pararTrilha();
    estado.iniciado = true;
    $("#intro").hidden = true;
    $("#hud").hidden = false;
    atualizarHud();
    if (estado.chave && !estado.portaAberta) {
      toast("A chave está com você. Ele já sabe.", 4200);
      setTimeout(iniciarCacada, 1800);
    } else if (totalResolvidas() > 0) {
      toast("Progresso restaurado. As provas continuam registradas.", 4200);
    } else {
      legenda("O arquivo abriu. O labirinto está logo abaixo.", 4200);
    }
    setTimeout(() => canvas.focus?.(), 100);
  });

  $("#btn-mapa").addEventListener("click", () => (estado.mapaAberto ? fecharMapa() : abrirMapa()));
  $("#mapa-fechar").addEventListener("click", fecharMapa);
  $("#btn-som").addEventListener("click", alternarSom);
  $("#btn-trilha")?.addEventListener("click", alternarTrilha);
  $("#menu-musica")?.addEventListener("click", alternarTrilha);
  $("#livraria-sair").addEventListener("click", fecharLivraria);
  $("#livraria-sair2").addEventListener("click", fecharLivraria);
  $("#livraria-cofre").addEventListener("click", abrirCofre);
  $("#pz-fechar").addEventListener("click", fecharProva);
  $("#pz-form").addEventListener("submit", enviarProva);
  $("#tentar").addEventListener("click", renascer);
  $("#sair").addEventListener("click", () => {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ tipo: "carlito:sair" }, "*");
    } else {
      location.href = "/";
    }
  });

  // Toque: botões de movimento contínuo enquanto pressionados.
  document.querySelectorAll("[data-move]").forEach((b) => {
    const map = { f: "f", b: "b", l: "l", r: "r" };
    const set = (on) => (on ? teclas.add(map[b.dataset.move]) : teclas.delete(map[b.dataset.move]));
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); set(true); });
    b.addEventListener("pointerup", () => set(false));
    b.addEventListener("pointercancel", () => set(false));
    b.addEventListener("pointerleave", () => set(false));
  });
  document.querySelectorAll("[data-turn]").forEach((b) => {
    const map = { l: "girar_l", r: "girar_r" };
    const set = (on) => (on ? teclas.add(map[b.dataset.turn]) : teclas.delete(map[b.dataset.turn]));
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); set(true); });
    b.addEventListener("pointerup", () => set(false));
    b.addEventListener("pointercancel", () => set(false));
    b.addEventListener("pointerleave", () => set(false));
  });
  document.querySelectorAll("[data-act='e']").forEach((b) => {
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); interagir(); });
  });

  /* ───────────────────────── boot ───────────────────────── */

  estado.mapa = criarMapa();
  estado.mapa = posicionarColecionaveis(estado.mapa);
  PORTA_TRANCADA = estado.mapa.portaTrancada;
  carregarProgresso();
  atualizarHud();
  estado.player.x = 1.5;
  estado.player.y = 1.5;
  estado.player.dir = 0;
  // Descobre o que está perto do início para o mapa não nascer vazio.
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (Math.hypot(x - 1, y - 1) < 3) estado.visitados.add(`${x},${y}`);
    }
  }
  if (totalResolvidas() > 0) {
    $("#entrar").textContent = "CONTINUAR DE ONDE PAROU";
  } else {
    $("#entrar").textContent = "ENTRAR NO LABIRINTO";
  }
  // Deixe o player do YouTube pronto antes do clique em ENTRAR; assim o play
  // acontece dentro do gesto do usuário, e não depois que ele já expirou.
  criarPlayerTrilha();
  atualizarMenuTrilha();
  requestAnimationFrame(loop);

  // Ajuda de inspeção; não existe no build normal.
  const debugLocal = new URLSearchParams(location.search).has("debug") &&
    /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (debugLocal) {
    window.__CARLITO__ = {
      estado,
      mapa: estado.mapa,
      sala: SALA_LIVRARIA,
      audio,
      trilha,
      entrada: SALA_LIVRARIA,
      abrirLivraria,
      fecharLivraria,
      renderLivraria,
      irPara(n) {
        const s = estado.mapa.estacoes[n - 1];
        if (!s) return;
        estado.player.x = s.x + 0.5;
        estado.player.y = s.y + 1.5;
        estado.player.dir = -Math.PI / 2;
        estado.visitados.add(`${s.x},${s.y}`);
      },
      resolver(n) {
        const s = estado.mapa.estacoes[n - 1];
        if (!s) return;
        estado.resolvidas[n] = HASHES[n - 1].map((c) => c.k);
        salvarProgresso();
        atualizarHud();
      },
      abrir(n) { const s = estado.mapa.estacoes[n - 1]; if (s) abrirProva(s); },
      final: abrirFinal,
    };
  }
})();
