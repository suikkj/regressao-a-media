import { CFG, LIVROS, ORDEM_LIVROS, NOTAS, MAPAS } from "./conteudo.js";

/* ───────────────────────── util ───────────────────────── */

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const canvas = $("#tela");
const ctx = canvas.getContext("2d", { alpha: false });
ctx.imageSmoothingEnabled = false;
const LARGURA = CFG.largura;
const ALTURA = CFG.altura;
const PLANO = Math.tan(CFG.fov / 2);

const TECLAS = new Set();
const estado = {
  tela: "menu",
  iniciado: false,
  cena: "atrio",
  player: { x: 11.5, y: 14.5, dir: -Math.PI / 2 },
  inventario: new Set(),
  livros: new Set(),
  notasLidas: new Set(),
  pontosColetados: new Set(),
  visitados: {},
  estante: [],
  cofre: false,
  chave: false,
  portaAberta: false,
  capitulo: 1,
  codigos: new Set(),
  selos: new Set(),
  fechaduraAtual: null,
  final: false,
  cacada: false,
  mortes: 0,
  ruido: 0,
  andando: 0,
  correndo: false,
  tempo: 0,
  dt: 0,
  modal: null,
  mapaAberto: false,
  checkpoint: null,
  ele: { ativo: false, x: 0, y: 0, modo: "patrulha", alvo: null, cooldown: 0, boost: 0 },
  parado: { ativo: false, t: 0, quebrou: false, cooldown: 0 },
  som: true,
};

const ITENS = {
  chave: {
    nome: "Chave enferrujada",
    tipo: "chave",
    desc: "Abre a porta de serviço do Átrio.",
  },
  "chave-arquivo": {
    nome: "Chave do Arquivo Morto",
    tipo: "chave",
    desc: "Retirada do armário de prontuários da Enfermaria.",
  },
  "chave-capela": {
    nome: "Chave da Capela",
    tipo: "chave",
    desc: "A fita da máquina de escrever estava enrolada nela.",
  },
  "chave-caldeira": {
    nome: "Chave da Caldeira",
    tipo: "chave",
    desc: "O altar cedeu quando as três velas foram nomeadas.",
  },
  "chave-quarto": {
    nome: "Chave do Quarto",
    tipo: "chave",
    desc: "A pressão da caldeira abriu a última porta.",
  },
};
for (const l of LIVROS) {
  ITENS[l.id] = {
    nome: l.titulo,
    tipo: "livro",
    desc: `${l.autor} · ${l.ano} · carimbo ${l.carimbo}`,
  };
}

/* ───────────────────────── áudio ───────────────────────── */

const audio = {
  ctx: null,
  master: null,
  drone: null,
  coracaoTimer: null,
  temaTimer: null,
  caca: {
    buffer: null,
    source: null,
    panner: null,
    gain: null,
    filtro: null,
    distorcao: null,
    carregando: false,
    falhou: false,
    drive: -1,
  },
};

function iniciarAudio() {
  if (audio.ctx) {
    audio.ctx.resume?.();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio.ctx = new AC();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.55;
  audio.master.connect(audio.ctx.destination);
  criarDrone();
  setTimeout(heartbeat, 1900);
  carregarCaca();
}

function pararTema() {
  clearTimeout(audio.temaTimer);
  audio.temaTimer = null;
}

function iniciarTemaMenu() {
  if (!audio.ctx) iniciarAudio();
  if (!audio.ctx) return;
  pararTema();
  agendarTema();
}

function criarDrone() {
  if (!audio.ctx || audio.drone) return;
  const o1 = audio.ctx.createOscillator();
  const o2 = audio.ctx.createOscillator();
  const g1 = audio.ctx.createGain();
  const g2 = audio.ctx.createGain();
  const f = audio.ctx.createBiquadFilter();
  o1.type = "sine";
  o2.type = "triangle";
  o1.frequency.value = 43;
  o2.frequency.value = 68;
  g1.gain.value = 0.026;
  g2.gain.value = 0.012;
  f.type = "lowpass";
  f.frequency.value = 240;
  o1.connect(g1);
  o2.connect(g2);
  g1.connect(f);
  g2.connect(f);
  f.connect(audio.master);
  o1.start();
  o2.start();
  audio.drone = { o1, o2, g1, g2, f };
}

function nota(freq, atraso = 0, dur = 0.5, vol = 0.04, tipo = "sine") {
  if (!audio.ctx || !estado.som) return;
  const t = audio.ctx.currentTime + atraso;
  const o = audio.ctx.createOscillator();
  const g = audio.ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(audio.master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function ruido(dur = 0.3, vol = 0.1, freq = 700) {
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

function passo(correndo = false) {
  if (!audio.ctx || !estado.som) return;
  const alterna = Math.random() < 0.5 ? 0.9 : 1;
  nota((correndo ? 58 : 50) * alterna, 0, correndo ? 0.09 : 0.13, 0.027 * (correndo ? 1.35 : 1), "triangle");
  ruido(correndo ? 0.08 : 0.12, correndo ? 0.07 : 0.045, 340);
}

function agendarTema() {
  pararTema();
  if (!audio.ctx || !estado.som) return;
  const tema = [110, 110, 130.81, 98, 82.41, 98, 110, 146.83];
  const baixo = [55, 55, 58.27, 49, 43.65, 49, 55, 46.25];
  tema.forEach((f, i) => {
    nota(f, i * 1.85, 3.2, i % 3 === 0 ? 0.018 : 0.011, i % 2 ? "sine" : "triangle");
    nota(baixo[i], i * 1.85 + 0.08, 4.4, 0.013, "sine");
    if (i === 2 || i === 6) nota(f / 2, i * 1.85 + 0.12, 4.2, 0.013, "sine");
    if (i === 4) nota(f * 1.0595, i * 1.85 + 0.4, 2.2, 0.008, "sine");
  });
  audio.temaTimer = setTimeout(agendarTema, 16500);
}

function heartbeat() {
  if (!audio.ctx || !estado.iniciado || estado.tela === "morte" || estado.tela === "fim") return;
  const d = dist(estado.player, estado.ele);
  const emCacada = estado.cacada && estado.ele.ativo && estado.cena === "atrio";
  if (emCacada) {
    const freq = 42 + Math.max(0, 10 - d) * 2.5;
    nota(freq, 0, 0.16, 0.08, "sine");
    nota(freq * 1.01, 0.18, 0.14, 0.05, "sine");
    if (d < 4) ruido(0.07, 0.045, 180);
  }
  const intervalo = emCacada
    ? clamp(760 - (9 - Math.min(d, 9)) * 62, 250, 760)
    : (estado.modal ? 1600 : 1900);
  audio.coracaoTimer = setTimeout(heartbeat, intervalo);
}

function curvaDistorcao(drive) {
  const n = 1024;
  const curva = new Float32Array(n);
  const k = Math.max(0.001, drive) * 32;
  for (let i = 0; i < n; i += 1) {
    const x = (i * 2) / (n - 1) - 1;
    curva[i] = Math.tanh(k * x) / Math.tanh(k);
  }
  return curva;
}

async function carregarCaca() {
  if (!audio.ctx || audio.caca.buffer || audio.caca.carregando || audio.caca.falhou) return;
  audio.caca.carregando = true;
  try {
    const r = await fetch(new URL("./audio/caca.mp3", location.href));
    if (!r.ok) throw new Error("audio");
    audio.caca.buffer = await audio.ctx.decodeAudioData(await r.arrayBuffer());
  } catch {
    audio.caca.falhou = true;
  }
}

function iniciarCaca() {
  if (!audio.ctx || !estado.som || !estado.ele.ativo || estado.tela === "morte" || !audio.caca.buffer) {
    if (!audio.caca.buffer) carregarCaca().then(() => { if (estado.ele.ativo) iniciarCaca(); });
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
  panner.maxDistance = 26;
  panner.rolloffFactor = 0.9;
  const filtro = audio.ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 9000;
  filtro.Q.value = 0.7;
  const distorcao = audio.ctx.createWaveShaper();
  distorcao.oversample = "4x";
  distorcao.curve = curvaDistorcao(0.08);
  const ganho = audio.ctx.createGain();
  ganho.gain.value = 0.65;
  fonte.connect(filtro);
  filtro.connect(distorcao);
  distorcao.connect(panner);
  panner.connect(ganho);
  ganho.connect(audio.master);
  audio.caca.source = fonte;
  audio.caca.panner = panner;
  audio.caca.filtro = filtro;
  audio.caca.distorcao = distorcao;
  audio.caca.gain = ganho;
  audio.caca.drive = 0.08;
  fonte.start();
  atualizarCaca();
}

function atualizarCaca() {
  if (!audio.ctx || !audio.caca.source || !audio.caca.panner) return;
  const t = audio.ctx.currentTime;
  const p = audio.caca.panner;
  if (p.positionX) {
    p.positionX.setValueAtTime(estado.ele.x, t);
    p.positionY.setValueAtTime(0, t);
    p.positionZ.setValueAtTime(estado.ele.y, t);
  } else p.setPosition?.(estado.ele.x, 0, estado.ele.y);
  const d = dist(estado.player, estado.ele);
  const perto = clamp(1 - d / 11, 0, 1);
  const drive = clamp(0.08 + perto * 0.88, 0.08, 0.96);
  if (audio.caca.distorcao && Math.abs(drive - audio.caca.drive) > 0.06) {
    audio.caca.distorcao.curve = curvaDistorcao(drive);
    audio.caca.drive = drive;
  }
  if (audio.caca.filtro) audio.caca.filtro.frequency.setTargetAtTime(9400 - perto * 6900, t, 0.08);
  if (audio.caca.gain) audio.caca.gain.gain.setTargetAtTime(0.5 + perto * 0.28, t, 0.1);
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
    } else fonte.stop();
  } catch { /* já parou */ }
  audio.caca.panner = null;
  audio.caca.gain = null;
  audio.caca.filtro = null;
  audio.caca.distorcao = null;
  audio.caca.drive = -1;
}

/* ───────────────────────── save ───────────────────────── */

function serializar() {
  return {
    cena: estado.cena,
    player: { ...estado.player },
    inventario: [...estado.inventario],
    livros: [...estado.livros],
    notasLidas: [...estado.notasLidas],
    pontosColetados: [...estado.pontosColetados],
    visitados: estado.visitados,
    estante: estado.estante,
    cofre: estado.cofre,
    chave: estado.chave,
    portaAberta: estado.portaAberta,
    capitulo: estado.capitulo,
    codigos: [...estado.codigos],
    selos: [...estado.selos],
    final: estado.final,
    mortes: estado.mortes,
    som: estado.som,
    checkpoint: estado.checkpoint,
    tempo: Math.min(estado.tempo, 99999),
  };
}

function salvar() {
  if (!estado.iniciado) return;
  try {
    localStorage.setItem(CFG.save, JSON.stringify(serializar()));
    const el = $("#toast");
    el.textContent = "progresso registrado";
    el.dataset.on = "1";
    clearTimeout(salvar.timer);
    salvar.timer = setTimeout(() => { el.dataset.on = "0"; }, 1300);
  } catch { /* modo privado */ }
}

function existeSave() {
  try {
    const bruto = localStorage.getItem(CFG.save);
    if (!bruto) return false;
    const d = JSON.parse(bruto);
    return d && MAPAS[d.cena];
  } catch {
    return false;
  }
}

function carregarSave() {
  try {
    const d = JSON.parse(localStorage.getItem(CFG.save) || "null");
    if (!d || !MAPAS[d.cena]) return false;
    estado.cena = d.cena;
    estado.player = { ...MAPAS[d.cena].spawn, ...(d.player || {}) };
    estado.inventario = new Set((d.inventario || []).filter((id) => ITENS[id]));
    estado.livros = new Set((d.livros || []).filter((id) => LIVROS.some((l) => l.id === id)));
    estado.notasLidas = new Set((d.notasLidas || []).filter((id) => NOTAS[id]));
    estado.pontosColetados = new Set(d.pontosColetados || []);
    estado.visitados = d.visitados || {};
    estado.estante = (d.estante || []).filter((id) => LIVROS.some((l) => l.id === id)).slice(0, 6);
    estado.cofre = d.cofre === true;
    estado.chave = d.chave === true;
    estado.portaAberta = d.portaAberta === true;
    estado.capitulo = clamp(Number(d.capitulo) || 1, 1, 6);
    estado.codigos = new Set(Array.isArray(d.codigos) ? d.codigos : []);
    estado.selos = new Set(Array.isArray(d.selos) ? d.selos : []);
    estado.final = d.final === true;
    estado.mortes = Number(d.mortes) || 0;
    estado.som = d.som !== false;
    estado.checkpoint = d.checkpoint || null;
    estado.tempo = Number(d.tempo) || 0;
    estado.ele = { ativo: false, x: 0, y: 0, modo: "patrulha", alvo: null, cooldown: 0, boost: 0 };
    estado.cacada = false;
    estado.tela = "jogo";
    estado.iniciado = true;
    return true;
  } catch {
    return false;
  }
}

function novoJogo() {
  estado.tela = "jogo";
  estado.iniciado = true;
  estado.cena = "atrio";
  estado.player = { ...MAPAS.atrio.spawn };
  estado.inventario = new Set();
  estado.livros = new Set();
  estado.notasLidas = new Set();
  estado.pontosColetados = new Set();
  estado.visitados = {};
  estado.estante = [];
  estado.cofre = false;
  estado.chave = false;
  estado.portaAberta = false;
  estado.capitulo = 1;
  estado.codigos = new Set();
  estado.selos = new Set();
  estado.final = false;
  estado.cacada = false;
  estado.mortes = 0;
  estado.ruido = 0;
  estado.checkpoint = null;
  estado.ele = { ativo: false, x: 0, y: 0, modo: "patrulha", alvo: null, cooldown: 0, boost: 0 };
  estado.parado = { ativo: false, t: 0, quebrou: false, cooldown: 0 };
  marcarVisitados();
  marcarCheckpoint();
  salvar();
}

function marcarCheckpoint() {
  estado.checkpoint = { cena: estado.cena, player: { ...estado.player } };
}

/* ───────────────────────── mapas ───────────────────────── */

function mapa() {
  return MAPAS[estado.cena];
}

function celula(x, y) {
  const m = mapa();
  const linha = m.mapa[Math.floor(y)];
  if (!linha) return "#";
  return linha[Math.floor(x)] ?? "#";
}

function parede(x, y) {
  return celula(x, y) !== ".";
}

function dentro(x, y) {
  return y >= 0 && y < mapa().mapa.length && x >= 0 && x < mapa().mapa[0].length;
}

function podeAndar(x, y) {
  const r = 0.18;
  return !parede(Math.floor(x - r), Math.floor(y - r)) &&
    !parede(Math.floor(x + r), Math.floor(y - r)) &&
    !parede(Math.floor(x - r), Math.floor(y + r)) &&
    !parede(Math.floor(x + r), Math.floor(y + r));
}

function semParede(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const passos = Math.ceil(Math.hypot(dx, dy) * 9);
  for (let i = 1; i < passos; i += 1) {
    const t = i / passos;
    if (parede(ax + dx * t, ay + dy * t)) return false;
  }
  return true;
}

function marcarVisitados() {
  const p = estado.player;
  const cx = Math.floor(p.x);
  const cy = Math.floor(p.y);
  for (let y = cy - 2; y <= cy + 2; y += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      if (!dentro(x, y)) continue;
      if (!estado.visitados[estado.cena]) estado.visitados[estado.cena] = [];
      const id = `${x},${y}`;
      if (!estado.visitados[estado.cena].includes(id)) estado.visitados[estado.cena].push(id);
    }
  }
}

function proximoPasso(sx, sy, tx, ty) {
  const m = mapa();
  const d = bfs(m, tx, ty);
  if (!d[sy] || d[sy][sx] < 0) return null;
  let melhor = null;
  let valor = d[sy][sx];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = sx + dx;
    const ny = sy + dy;
    if (!dentro(nx, ny) || parede(nx, ny)) continue;
    if (d[ny] && d[ny][nx] >= 0 && d[ny][nx] < valor) {
      valor = d[ny][nx];
      melhor = { x: nx, y: ny };
    }
  }
  return melhor;
}

function bfs(m, sx, sy) {
  const distancias = m.mapa.map((linha) => linha.split("").map(() => -1));
  if (!distancias[sy] || distancias[sy][sx] === undefined) return distancias;
  const fila = [[sx, sy]];
  distancias[sy][sx] = 0;
  for (let i = 0; i < fila.length; i += 1) {
    const [x, y] = fila[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (distancias[ny] === undefined || distancias[ny][nx] === undefined) continue;
      if (m.mapa[ny][nx] !== "." || distancias[ny][nx] >= 0) continue;
      distancias[ny][nx] = distancias[y][x] + 1;
      fila.push([nx, ny]);
    }
  }
  return distancias;
}

function pontoPerto(raio = CFG.raioInteracao) {
  const p = estado.player;
  let melhor = null;
  let menor = raio;
  for (const ponto of mapa().pontos) {
    if (chavePonto(ponto) && estado.pontosColetados.has(chavePonto(ponto))) continue;
    if (ponto.tipo === "nota" && estado.notasLidas.has(ponto.nota)) continue;
    const d = dist(p, { x: ponto.x + 0.5, y: ponto.y + 0.5 });
    let angulo = Math.atan2(ponto.y + 0.5 - p.y, ponto.x + 0.5 - p.x) - p.dir;
    while (angulo > Math.PI) angulo -= Math.PI * 2;
    while (angulo < -Math.PI) angulo += Math.PI * 2;
    if (Math.abs(angulo) > 1.18) continue;
    if (d < menor && semParede(p.x, p.y, ponto.x + 0.5, ponto.y + 0.5)) {
      menor = d;
      melhor = ponto;
    }
  }
  return melhor;
}

function chavePonto(ponto) {
  if (ponto.tipo === "item") return `${estado.cena}:${ponto.x}:${ponto.y}:${ponto.item}`;
  if (ponto.tipo === "nota") return `${estado.cena}:nota:${ponto.nota}`;
  return null;
}

/* ───────────────────────── texturas ───────────────────────── */

const TEX = 64;
const TEX_PAREDE = { "#": "pedra", B: "estante", M: "metal", A: "arquivo", W: "madeira", T: "azulejo" };
const TEXTURAS = {};

function hash(x, y, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 1447) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function textura(nome) {
  if (TEXTURAS[nome]) return TEXTURAS[nome];
  const c = document.createElement("canvas");
  c.width = TEX;
  c.height = TEX;
  const g = c.getContext("2d", { alpha: false });
  if (nome === "estante") {
    g.fillStyle = "#21150e";
    g.fillRect(0, 0, TEX, TEX);
    for (let y = 4; y < TEX; y += 20) {
      g.fillStyle = "#382418";
      g.fillRect(0, y + 15, TEX, 3);
      let x = 3;
      while (x < TEX - 2) {
        const w = 2 + Math.floor(hash(x, y, 9) * 3);
        const cores = ["#63342c", "#31504a", "#6e5928", "#3c2c4a", "#4f2f37"];
        g.fillStyle = cores[Math.floor(hash(x, y, 21) * cores.length)];
        g.fillRect(x, y + 2, w, 12);
        x += w + 1;
      }
    }
    g.fillStyle = "rgba(0,0,0,.25)";
    g.fillRect(0, 0, TEX, TEX);
  } else if (nome === "metal") {
    g.fillStyle = "#252729";
    g.fillRect(0, 0, TEX, TEX);
    for (let y = 2; y < TEX; y += 16) {
      g.fillStyle = y % 32 ? "#303335" : "#1d2021";
      g.fillRect(0, y, TEX, 14);
      g.fillStyle = "rgba(180,160,125,.22)";
      g.fillRect(0, y, TEX, 1);
    }
    for (const x of [8, 55]) {
      for (const y of [9, 25, 41, 57]) {
        g.fillStyle = "#55504a";
        g.beginPath();
        g.arc(x, y, 2, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = "rgba(100,20,16,.28)";
    g.fillRect(13, 19, 2, 32);
  } else if (nome === "arquivo") {
    g.fillStyle = "#29251e";
    g.fillRect(0, 0, TEX, TEX);
    for (let y = 1; y < TEX; y += 16) {
      g.fillStyle = "#373126";
      g.fillRect(1, y, TEX - 2, 13);
      g.fillStyle = "#15120e";
      g.fillRect(3, y + 2, TEX - 6, 9);
      g.fillStyle = "#897352";
      g.fillRect(TEX / 2 - 2, y + 5, 4, 1);
    }
    g.fillStyle = "rgba(160,120,70,.12)";
    g.fillRect(0, 0, TEX, 1);
  } else if (nome === "madeira") {
    g.fillStyle = "#3b2618";
    g.fillRect(0, 0, TEX, TEX);
    for (let x = 0; x < TEX; x += 16) {
      g.fillStyle = x % 32 ? "#4b301e" : "#322012";
      g.fillRect(x, 0, 15, TEX);
      g.fillStyle = "rgba(15,8,4,.35)";
      g.fillRect(x + 15, 0, 1, TEX);
    }
    for (let y = 7; y < TEX; y += 19) {
      g.fillStyle = "rgba(20,10,5,.24)";
      g.fillRect(0, y, TEX, 1);
    }
  } else if (nome === "azulejo") {
    g.fillStyle = "#6e726a";
    g.fillRect(0, 0, TEX, TEX);
    for (let y = 0; y < TEX; y += 16) {
      for (let x = 0; x < TEX; x += 16) {
        g.fillStyle = (x + y) % 32 ? "#9a9785" : "#858777";
        g.fillRect(x + 1, y + 1, 14, 14);
        g.fillStyle = "rgba(255,255,255,.08)";
        g.fillRect(x + 2, y + 2, 12, 1);
      }
    }
    g.fillStyle = "rgba(30,35,30,.25)";
    g.fillRect(0, 0, TEX, TEX);
  } else {
    // pedra / reboco antigo
    g.fillStyle = "#5f574b";
    g.fillRect(0, 0, TEX, TEX);
    for (let y = 0; y < TEX; y += 1) {
      for (let x = 0; x < TEX; x += 1) {
        const n = hash(x, y, 3);
        const v = Math.floor(103 + n * 34 - (y % 8 === 0 ? 18 : 0));
        g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
        if (n > 0.82) g.fillStyle = "#756a5b";
        g.fillRect(x, y, 1, 1);
      }
    }
    for (let i = 0; i < 9; i += 1) {
      const x = Math.floor(hash(i, 3, 8) * TEX);
      const y = Math.floor(hash(i, 8, 4) * TEX);
      g.strokeStyle = "rgba(30,24,18,.32)";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 3, y + 7);
      g.lineTo(x + 1, y + 13);
      g.stroke();
    }
  }
  const dados = g.getImageData(0, 0, TEX, TEX).data;
  TEXTURAS[nome] = { canvas: c, dados };
  return TEXTURAS[nome];
}

/* ───────────────────────── render ───────────────────────── */

const fundo = ctx.createImageData(LARGURA, ALTURA);
const zbuffer = new Float32Array(LARGURA);

function desenhar() {
  if (!estado.iniciado && estado.tela === "menu") {
    // Still draws a dark establishing shot behind the menu.
  }
  desenharFundo();
  desenharParedes();
  desenharSprites();
  desenharCacada();
}

function desenharFundo() {
  const m = mapa();
  const dirX = Math.cos(estado.player.dir);
  const dirY = Math.sin(estado.player.dir);
  const planoX = -dirY * PLANO;
  const planoY = dirX * PLANO;
  const chao = textura(m.piso || "pedra");
  const teto = textura("pedra");
  const dados = fundo.data;
  const p = estado.player;
  const r0x = dirX - planoX;
  const r0y = dirY - planoY;
  const r1x = dirX + planoX;
  const r1y = dirY + planoY;
  for (let y = 0; y < ALTURA; y += 1) {
    const dy = y - ALTURA / 2;
    const baixo = dy > 0;
    const abs = Math.abs(dy) || 0.5;
    const rowDist = (ALTURA * 0.5) / abs;
    const passoX = (rowDist * (r1x - r0x)) / LARGURA;
    const passoY = (rowDist * (r1y - r0y)) / LARGURA;
    let fx = p.x + rowDist * r0x;
    let fy = p.y + rowDist * r0y;
    const tex = baixo ? chao : teto;
    const perto = clamp(1 - rowDist / 10.5, 0, 1);
    const luz = baixo ? 0.2 + 0.9 * perto : 0.1 + 0.58 * perto;
    const linha = y * LARGURA * 4;
    for (let x = 0; x < LARGURA; x += 1) {
      const tx = Math.floor(fx * TEX) & (TEX - 1);
      const ty = Math.floor(fy * TEX) & (TEX - 1);
      const ti = (ty * TEX + tx) * 4;
      const feixe = 0.78 + 0.22 * (1 - Math.abs(x - LARGURA / 2) / (LARGURA / 2));
      const l = luz * feixe * (0.92 + 0.08 * Math.sin(estado.tempo * 2.1 + rowDist));
      const o = linha + x * 4;
      dados[o] = tex.dados[ti] * l;
      dados[o + 1] = tex.dados[ti + 1] * l;
      dados[o + 2] = tex.dados[ti + 2] * l;
      dados[o + 3] = 255;
      fx += passoX;
      fy += passoY;
    }
  }
  ctx.putImageData(fundo, 0, 0);
}

function desenharParedes() {
  const p = estado.player;
  const dirX = Math.cos(p.dir);
  const dirY = Math.sin(p.dir);
  const planoX = -dirY * PLANO;
  const planoY = dirX * PLANO;
  for (let x = 0; x < LARGURA; x += 1) {
    const camera = (2 * x) / LARGURA - 1;
    const rdx = dirX + planoX * camera;
    const rdy = dirY + planoY * camera;
    let mapX = Math.floor(p.x);
    let mapY = Math.floor(p.y);
    const deltaX = Math.abs(1 / (rdx || 0.00001));
    const deltaY = Math.abs(1 / (rdy || 0.00001));
    const passoX = rdx < 0 ? -1 : 1;
    const passoY = rdy < 0 ? -1 : 1;
    let ladoX = rdx < 0 ? (p.x - mapX) * deltaX : (mapX + 1 - p.x) * deltaX;
    let ladoY = rdy < 0 ? (p.y - mapY) * deltaY : (mapY + 1 - p.y) * deltaY;
    let lado = 0;
    let ch = "#";
    for (let i = 0; i < 80; i += 1) {
      if (ladoX < ladoY) {
        ladoX += deltaX;
        mapX += passoX;
        lado = 0;
      } else {
        ladoY += deltaY;
        mapY += passoY;
        lado = 1;
      }
      if (!dentro(mapX, mapY)) { ch = "#"; break; }
      ch = mapa().mapa[mapY][mapX];
      if (ch !== ".") break;
    }
    const distParede = lado === 0 ? (mapX - p.x + (1 - passoX) / 2) / (rdx || 0.00001) : (mapY - p.y + (1 - passoY) / 2) / (rdy || 0.00001);
    const d = Math.max(0.03, Math.abs(distParede));
    zbuffer[x] = d;
    const altura = Math.min(ALTURA * 2.2, ALTURA / d);
    const inicio = ALTURA / 2 - altura / 2;
    let paredeX = lado === 0 ? p.y + distParede * rdy : p.x + distParede * rdx;
    paredeX -= Math.floor(paredeX);
    const tex = textura(TEX_PAREDE[ch] || "pedra");
    let texX = Math.floor(paredeX * TEX);
    if ((lado === 0 && rdx > 0) || (lado === 1 && rdy < 0)) texX = TEX - texX - 1;
    texX = clamp(texX, 0, TEX - 1);
    ctx.drawImage(tex.canvas, texX, 0, 1, TEX, x, inicio, 1, altura);
    const feixe = 0.48 + 0.52 * (1 - Math.abs(camera));
    const luz = clamp(0.4 + 1.0 / (1 + d * 0.16) * feixe, 0, 1);
    ctx.fillStyle = `rgba(3,3,2,${(1 - luz).toFixed(3)})`;
    ctx.fillRect(x, inicio, 1, altura);
    if (ch === "B") {
      ctx.fillStyle = `rgba(86,45,34,${(0.16 * luz).toFixed(3)})`;
      ctx.fillRect(x, inicio, 1, altura);
    }
  }
}

function projetar(x, y, escala = 0.92) {
  const p = estado.player;
  const dirX = Math.cos(p.dir);
  const dirY = Math.sin(p.dir);
  const planoX = -dirY * PLANO;
  const planoY = dirX * PLANO;
  const dx = x - p.x;
  const dy = y - p.y;
  const inv = 1 / (planoX * dirY - dirX * planoY);
  const tx = inv * (dirY * dx - dirX * dy);
  const ty = inv * (-planoY * dx + planoX * dy);
  if (ty <= 0.08) return null;
  return {
    x: (LARGURA / 2) * (1 + tx / ty),
    y: ty,
    tamanho: Math.abs(ALTURA / ty) * escala,
  };
}

function desenharSprites() {
  const lista = [];
  for (const ponto of mapa().pontos) {
    if (chavePonto(ponto) && estado.pontosColetados.has(chavePonto(ponto))) continue;
    if (ponto.tipo === "nota" && estado.notasLidas.has(ponto.nota)) continue;
    if (ponto.tipo === "item" && estado.livros.has(ponto.item)) continue;
    const pr = projetar(ponto.x + 0.5, ponto.y + 0.5, ponto.tipo === "porta" ? 1.05 : 0.75);
    if (pr && pr.tamanho > 0 && pr.tamanho < ALTURA * 2.4) lista.push({ ...pr, ponto });
  }
  if (estado.ele.ativo) {
    const pr = projetar(estado.ele.x, estado.ele.y, 1.12);
    if (pr && pr.tamanho > 0) lista.push({ ...pr, ele: true });
  }
  lista.sort((a, b) => b.y - a.y);
  for (const item of lista) {
    if (item.x < -80 || item.x > LARGURA + 80) continue;
    const col = Math.round(clamp(item.x, 0, LARGURA - 1));
    if (zbuffer[col] < item.y) continue;
    if (item.ele) desenharEle(item);
    else desenharPonto(item);
  }
}

function desenharPonto(item) {
  const { x, tamanho, ponto } = item;
  const base = ALTURA / 2 + tamanho * 0.46;
  const w = Math.max(10, tamanho * 0.45);
  const h = Math.max(14, tamanho * 0.8);
  ctx.save();
  ctx.translate(x, base);
  if (ponto.tipo === "porta" || ponto.tipo === "portaSelada") {
    const largura = Math.max(18, tamanho * 0.55);
    const altura = Math.max(32, tamanho * 0.92);
    ctx.fillStyle = ponto.tipo === "portaSelada" ? "#0d0907" : "#1d120b";
    ctx.fillRect(-largura / 2, -altura, largura, altura);
    ctx.strokeStyle = ponto.tipo === "portaSelada" ? "#4c2c24" : "#8a6239";
    ctx.lineWidth = Math.max(1, largura * 0.025);
    ctx.strokeRect(-largura / 2, -altura, largura, altura);
    ctx.fillStyle = "rgba(199,155,91,.75)";
    ctx.font = `${Math.max(5, tamanho * 0.045)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(ponto.nome.toUpperCase(), 0, -altura - 5);
    ctx.beginPath();
    ctx.arc(largura * 0.27, -altura * 0.48, Math.max(1, largura * 0.035), 0, Math.PI * 2);
    ctx.fill();
    if (ponto.tipo === "portaSelada") {
      ctx.strokeStyle = "rgba(140,48,42,.8)";
      ctx.beginPath();
      ctx.moveTo(-largura / 2, -altura);
      ctx.lineTo(largura / 2, 0);
      ctx.moveTo(largura / 2, -altura);
      ctx.lineTo(-largura / 2, 0);
      ctx.stroke();
    }
  } else if (ponto.tipo === "portaTrancada") {
    const largura = Math.max(20, tamanho * 0.58);
    const altura = Math.max(34, tamanho * 0.95);
    ctx.fillStyle = "#160e09";
    ctx.fillRect(-largura / 2, -altura, largura, altura);
    ctx.strokeStyle = "#8e392c";
    ctx.lineWidth = Math.max(1, largura * 0.03);
    ctx.strokeRect(-largura / 2, -altura, largura, altura);
    ctx.fillStyle = "#c79b5b";
    ctx.font = `${Math.max(5, tamanho * 0.045)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText("SERVIÇO", 0, -altura - 5);
    ctx.beginPath();
    ctx.arc(0, -altura * 0.48, Math.max(1.5, largura * 0.06), 0, Math.PI * 2);
    ctx.stroke();
  } else if (ponto.tipo === "item") {
    const livro = LIVROS.find((l) => l.id === ponto.item);
    if (livro) {
      const glow = ctx.createRadialGradient(0, -h * 0.5, 0, 0, -h * 0.5, w * 1.6);
      glow.addColorStop(0, "rgba(230,187,116,.38)");
      glow.addColorStop(1, "rgba(230,187,116,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(-w * 1.6, -h * 1.5, w * 3.2, h * 2);
      ctx.fillStyle = livro.cor;
      ctx.fillRect(-w * 0.3, -h, w * 0.6, h * 0.72);
      ctx.fillStyle = "rgba(240,220,180,.8)";
      ctx.fillRect(-w * 0.21, -h * 0.86, w * 0.42, 2);
      ctx.fillStyle = "rgba(0,0,0,.5)";
      ctx.fillRect(-w * 0.2, -h * 0.48, w * 0.4, 1);
    }
  } else if (ponto.tipo === "nota") {
    ctx.rotate(-0.06);
    ctx.fillStyle = "#cdbb9a";
    ctx.fillRect(-w * 0.32, -h * 0.56, w * 0.64, h * 0.56);
    ctx.fillStyle = "rgba(70,50,30,.55)";
    for (let i = 0; i < 3; i += 1) ctx.fillRect(-w * 0.22, -h * 0.45 + i * 6, w * 0.44, 1);
    ctx.fillStyle = "rgba(199,155,91,.5)";
    ctx.fillRect(-w * 0.32, -h * 0.56, w * 0.64, 2);
  } else if (ponto.tipo === "estante") {
    ctx.fillStyle = "#24160d";
    ctx.fillRect(-w * 0.75, -h * 1.25, w * 1.5, h * 1.25);
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = i % 2 ? "#3d2515" : "#2a190e";
      ctx.fillRect(-w * 0.68, -h * 1.18 + i * h * 0.28, w * 1.36, 3);
      for (let j = 0; j < 5; j += 1) {
        ctx.fillStyle = ["#58332a", "#304946", "#645023"][(i + j) % 3];
        ctx.fillRect(-w * 0.62 + j * w * 0.24, -h * 1.12 + i * h * 0.28, w * 0.16, h * 0.18);
      }
    }
    ctx.strokeStyle = "rgba(199,155,91,.4)";
    ctx.strokeRect(-w * 0.75, -h * 1.25, w * 1.5, h * 1.25);
  } else if (ponto.tipo === "cofre") {
    ctx.fillStyle = "#2a2620";
    ctx.fillRect(-w * 0.45, -h * 0.7, w * 0.9, h * 0.7);
    ctx.strokeStyle = "#6e5a3d";
    ctx.strokeRect(-w * 0.45, -h * 0.7, w * 0.9, h * 0.7);
    ctx.fillStyle = "#b08a52";
    ctx.beginPath();
    ctx.arc(w * 0.18, -h * 0.37, Math.max(1.5, w * 0.08), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(199,155,91,.55)";
    ctx.font = `${Math.max(5, tamanho * 0.04)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText("COFRE", 0, -h * 0.78);
  } else {
    ctx.fillStyle = "rgba(17,13,10,.9)";
    ctx.fillRect(-w * 0.5, -h * 0.8, w, h * 0.8);
    ctx.strokeStyle = "rgba(140,110,74,.3)";
    ctx.strokeRect(-w * 0.5, -h * 0.8, w, h * 0.8);
    ctx.fillStyle = "rgba(199,155,91,.55)";
    ctx.font = `${Math.max(4, tamanho * 0.035)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(ponto.nome?.toUpperCase() || "", 0, -h * 0.9);
  }
  ctx.restore();
}

function desenharEle(item) {
  const { x, tamanho } = item;
  const h = Math.max(48, tamanho * 1.08);
  const w = Math.max(18, h * 0.5);
  const base = ALTURA / 2 + tamanho * 0.48;
  const tremor = estado.cacada ? (Math.random() - 0.5) * 1.4 : 0;
  ctx.save();
  ctx.translate(x + tremor, base);
  if (estado.cacada) {
    const aura = ctx.createRadialGradient(0, -h * 0.52, 1, 0, -h * 0.52, w * 1.5);
    aura.addColorStop(0, "rgba(128,31,25,.23)");
    aura.addColorStop(1, "rgba(128,31,25,0)");
    ctx.fillStyle = aura;
    ctx.fillRect(-w * 2, -h * 1.3, w * 4, h * 1.35);
  }
  // corpo / casaco
  ctx.fillStyle = "#030202";
  ctx.beginPath();
  ctx.moveTo(-w * 0.48, 0);
  ctx.quadraticCurveTo(-w * 0.62, -h * 0.24, -w * 0.48, -h * 0.4);
  ctx.quadraticCurveTo(-w * 0.3, -h * 0.48, 0, -h * 0.48);
  ctx.quadraticCurveTo(w * 0.3, -h * 0.48, w * 0.48, -h * 0.4);
  ctx.quadraticCurveTo(w * 0.62, -h * 0.24, w * 0.48, 0);
  ctx.quadraticCurveTo(0, h * 0.05, -w * 0.48, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(145,110,76,.3)";
  ctx.lineWidth = Math.max(0.7, w * 0.018);
  ctx.stroke();
  // cabeça
  ctx.fillStyle = "#020101";
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.53, w * 0.18, h * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  // aba do chapéu
  ctx.beginPath();
  ctx.moveTo(-w * 0.88, -h * 0.56);
  ctx.quadraticCurveTo(-w * 0.5, -h * 0.61, -w * 0.08, -h * 0.58);
  ctx.quadraticCurveTo(w * 0.38, -h * 0.59, w * 0.68, -h * 0.66);
  ctx.lineTo(w * 0.98, -h * 0.86);
  ctx.quadraticCurveTo(w * 0.82, -h * 0.76, w * 0.62, -h * 0.65);
  ctx.quadraticCurveTo(w * 0.2, -h * 0.58, -w * 0.22, -h * 0.57);
  ctx.quadraticCurveTo(-w * 0.58, -h * 0.555, -w * 0.88, -h * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(145,110,76,.34)";
  ctx.stroke();
  // copa
  ctx.fillStyle = "#020101";
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, -h * 0.58);
  ctx.lineTo(-w * 0.24, -h * 0.85);
  ctx.quadraticCurveTo(0, -h * 0.92, w * 0.2, -h * 0.86);
  ctx.lineTo(w * 0.26, -h * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(109,30,25,.85)";
  ctx.fillRect(-w * 0.23, -h * 0.64, w * 0.46, Math.max(1.5, h * 0.018));
  // olhos
  for (const lado of [-1, 1]) {
    ctx.save();
    ctx.shadowColor = "rgba(191,43,32,.7)";
    ctx.shadowBlur = Math.max(2, w * 0.12);
    ctx.fillStyle = "rgba(232,219,207,.9)";
    ctx.beginPath();
    ctx.ellipse(lado * w * 0.145, -h * 0.535, w * 0.085, Math.max(1.5, w * 0.032), lado * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(145,33,27,.95)";
    ctx.beginPath();
    ctx.ellipse(lado * w * 0.15, -h * 0.533, w * 0.031, Math.max(1.2, w * 0.024), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#130303";
    ctx.beginPath();
    ctx.ellipse(lado * w * 0.151, -h * 0.532, w * 0.013, Math.max(0.8, w * 0.016), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // fumaça
  ctx.strokeStyle = "rgba(15,12,11,.85)";
  ctx.lineWidth = Math.max(1, w * 0.035);
  ctx.globalAlpha = 0.65;
  for (let i = 0; i < 3; i += 1) {
    const fase = estado.tempo * (0.9 + i * 0.13) + i;
    ctx.beginPath();
    ctx.moveTo(w * 0.48, -h * 0.62 + i * h * 0.05);
    ctx.bezierCurveTo(
      w * 0.7 + Math.sin(fase) * w * 0.06, -h * 0.48,
      w * 0.58 + Math.cos(fase) * w * 0.08, -h * 0.3,
      w * 0.82 + Math.sin(fase * 1.1) * w * 0.04, -h * 0.18 + i * h * 0.05,
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function desenharCacada() {
  if (!estado.cacada) return;
  const g = ctx.createRadialGradient(LARGURA / 2, ALTURA / 2, ALTURA * 0.2, LARGURA / 2, ALTURA / 2, LARGURA * 0.72);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(0.7, "rgba(72,12,10,.06)");
  g.addColorStop(1, "rgba(100,10,9,.28)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LARGURA, ALTURA);
}

/* ───────────────────────── UI / estado ───────────────────────── */

function livroPorId(id) {
  return LIVROS.find((l) => l.id === id) || null;
}

function estanteCorreta() {
  return estado.estante.length === 6 &&
    estado.estante.every((id, i) => id === ORDEM_LIVROS[i]);
}

function objetivo() {
  if (estado.final) return "O Arquivo está aberto. Termine o que Carlito começou.";
  if (estado.capitulo >= 2) {
    const passos = {
      2: ["Enfermaria: encontre o prontuário de Carlito no armário.", "O prontuário abriu o Arquivo Morto. Volte ao Átrio.", "enfermaria"],
      3: ["Arquivo Morto: descubra o que a máquina de escrever assinou.", "A assinatura abriu a Capela. Volte ao Átrio.", "arquivo"],
      4: ["Capela: acenda as três velas na ordem da confissão.", "O altar cedeu. Volte ao Átrio e desça à Caldeira.", "capela"],
      5: ["Caldeira: equalize as três pressões antes que o prédio acorde.", "A pressão abriu o Quarto. Volte ao Átrio.", "caldeira"],
      6: ["Quarto de Carlito: abra a caixa de fitas com a sequência do cofre.", "A caixa está aberta. A fita está ouvindo.", "quarto"],
    };
    const p = passos[estado.capitulo];
    if (p) return estado.codigos.has(p[2]) ? p[1] : p[0];
  }
  if (estado.portaAberta) return "A Porta de Serviço está aberta. A Enfermaria espera.";
  if (estado.chave) return "A chave está com você. A porta de serviço fica no Átrio.";
  if (estado.livros.size < 6) return `Encontre os seis livros espalhados pelo Arquivo — ${estado.livros.size}/6.`;
  if (!estanteCorreta()) return "Volte à Livraria e organize os seis livros na estante.";
  if (!estado.cofre) return "A estante fechou a sequência. Abra o cofre.";
  return "Pegue a chave e saia da Livraria.";
}

function atualizarHud() {
  const m = mapa();
  $("#local").textContent = `${m.nome.toUpperCase()} · ${m.subtitulo.toUpperCase()}`;
  $("#objetivo").textContent = objetivo();
  $("#hud-livros").textContent = String(estado.livros.size);
  $("#hud-notas").textContent = String(estado.notasLidas.size);
  $("#hud-chave").hidden = !estado.chave;
  $("#ruido").style.width = `${Math.round(clamp(estado.ruido, 0, 1) * 100)}%`;
}

function legenda(texto, ms = 4600) {
  const el = $("#legenda");
  el.textContent = String(texto).replace(/<[^>]*>/g, "");
  clearTimeout(legenda.timer);
  legenda.timer = setTimeout(() => { el.textContent = ""; }, ms);
}

function toast(texto, ms = 3000) {
  const el = $("#toast");
  el.textContent = texto;
  el.dataset.on = "1";
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.dataset.on = "0"; }, ms);
}

function abrirModal(id) {
  estado.modal = id;
  document.querySelectorAll(".modal").forEach((m) => { m.hidden = true; });
  const el = ds(`#${id}`);
  if (el) el.hidden = false;
  $("#prompt").hidden = true;
  document.exitPointerLock?.();
}

function fecharModal(id = estado.modal) {
  const el = id ? ds(`#${id}`) : null;
  if (el) el.hidden = true;
  estado.modal = null;
  $("#prompt").hidden = true;
  if (estado.tela === "jogo") canvas.focus?.({ preventScroll: true });
}

function ds(sel) {
  return document.querySelector(sel);
}

function renderInventario() {
  const grade = $("#inv-grade");
  grade.replaceChildren();
  const ids = [...estado.inventario];
  $("#inv-vazio").hidden = ids.length > 0;
  for (const id of ids) {
    const item = ITENS[id];
    if (!item) continue;
    const div = document.createElement("div");
    div.className = `inv-item inv-item--${item.tipo}`;
    const b = document.createElement("b");
    b.textContent = item.nome;
    const span = document.createElement("span");
    span.textContent = item.desc;
    div.append(b, span);
    grade.append(div);
  }
}

function renderCaderno() {
  const alvo = $("#caderno-notas");
  alvo.replaceChildren();
  $("#caderno-objetivo").textContent = objetivo();
  for (const id of estado.notasLidas) {
    const nota = NOTAS[id];
    if (!nota) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nota-mini";
    const t = document.createElement("b");
    t.textContent = nota.titulo;
    const p = document.createElement("span");
    p.textContent = nota.corpo.slice(0, 80) + (nota.corpo.length > 80 ? "…" : "");
    b.append(t, p);
    b.addEventListener("click", () => { fecharModal("caderno"); abrirNota(id); });
    alvo.append(b);
  }
  if (!alvo.children.length) {
    const p = document.createElement("p");
    p.className = "modal__pe";
    p.textContent = "Nenhuma nota recolhida ainda.";
    alvo.append(p);
  }
}

function abrirNota(id) {
  const nota = NOTAS[id];
  if (!nota) return;
  estado.notasLidas.add(id);
  $("#nota-titulo").textContent = nota.titulo;
  $("#nota-corpo").textContent = nota.corpo;
  $("#nota-tag").textContent = "DOCUMENTO RECOLHIDO";
  atualizarHud();
  salvar();
  abrirModal("nota");
}

function abrirMapa() {
  estado.mapaAberto = true;
  abrirModal("mapa");
  desenharMapa();
}

function fecharMapa() {
  estado.mapaAberto = false;
  fecharModal("mapa");
}

function desenharMapa() {
  const c = $("#mapa-canvas");
  const g = c.getContext("2d");
  const m = mapa();
  const w = c.width;
  const h = c.height;
  g.fillStyle = "#080605";
  g.fillRect(0, 0, w, h);
  const cols = m.mapa[0].length;
  const rows = m.mapa.length;
  const escala = Math.min((w - 90) / cols, (h - 90) / rows);
  const ox = (w - cols * escala) / 2;
  const oy = 54;
  const vistos = new Set(estado.visitados[estado.cena] || []);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const paredeAqui = m.mapa[y][x] !== ".";
      const visto = vistos.has(`${x},${y}`);
      g.fillStyle = paredeAqui ? (visto ? "#352b22" : "#110e0b") : (visto ? "#a08b68" : "#19140f");
      g.fillRect(ox + x * escala, oy + y * escala, Math.ceil(escala), Math.ceil(escala));
    }
  }
  for (const ponto of m.pontos) {
    if (ponto.tipo !== "porta" && ponto.tipo !== "portaTrancada" && ponto.tipo !== "portaSelada") continue;
    const cor = ponto.tipo === "portaTrancada" ? "#8c302a" : ponto.tipo === "portaSelada" ? "#5d4b39" : "#7d9a7a";
    g.strokeStyle = cor;
    g.lineWidth = 2;
    g.strokeRect(ox + ponto.x * escala + 2, oy + ponto.y * escala + 2, escala - 4, escala - 4);
    g.fillStyle = cor;
    g.font = "8px monospace";
    g.textAlign = "center";
    g.fillText(ponto.nome.slice(0, 8), ox + (ponto.x + 0.5) * escala, oy + (ponto.y - 0.2) * escala);
  }
  g.fillStyle = "#d8c29b";
  g.beginPath();
  const px = ox + estado.player.x * escala;
  const py = oy + estado.player.y * escala;
  g.moveTo(px, py - 7);
  g.lineTo(px - 5, py + 5);
  g.lineTo(px + 5, py + 5);
  g.closePath();
  g.fill();
  g.fillStyle = "#9b8d78";
  g.font = "11px monospace";
  g.textAlign = "left";
  g.fillText(`${m.nome.toUpperCase()} · ${m.subtitulo.toUpperCase()}`, 20, 26);
  g.fillText(`${estado.livros.size}/6 livros · ${estado.notasLidas.size} notas · ${estado.chave ? "chave" : "sem chave"}`, 20, 42);
}

function abrirEstante() {
  if (!estado.livros.size) {
    toast("A estante está vazia. Encontre os livros no Arquivo.");
    legenda("A madeira está marcada por seis retângulos. Seis livros foram arrancados daqui.");
    return;
  }
  abrirModal("estante");
  renderEstante();
}

function renderEstante() {
  const slots = $("#estante-slots");
  const lista = $("#estante-lista");
  slots.replaceChildren();
  lista.replaceChildren();
  for (let i = 0; i < 6; i += 1) {
    const slot = document.createElement("div");
    slot.className = "slot";
    const n = document.createElement("span");
    n.className = "slot__n";
    n.textContent = String(i + 1);
    slot.append(n);
    const id = estado.estante[i];
    const livro = id ? livroPorId(id) : null;
    if (livro) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slot__livro";
      b.title = "Retirar da estante";
      b.textContent = `${livro.autor} · ${livro.carimbo}`;
      b.addEventListener("click", () => {
        if (estado.cofre) return;
        estado.estante.splice(i, 1);
        salvar();
        renderEstante();
      });
      slot.append(b);
    } else {
      const v = document.createElement("span");
      v.className = "slot__vazio";
      v.textContent = "—";
      slot.append(v);
    }
    slots.append(slot);
  }
  const fora = LIVROS
    .filter((l) => estado.livros.has(l.id) && !estado.estante.includes(l.id))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
  for (const livro of fora) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "livro-card";
    b.disabled = estado.cofre || estado.estante.length >= 6;
    const t = document.createElement("b");
    t.textContent = livro.titulo;
    const s = document.createElement("span");
    s.textContent = `${livro.autor} · ${livro.ano}`;
    const c = document.createElement("em");
    c.textContent = `carimbo ${livro.carimbo}`;
    b.append(t, s, c);
    b.addEventListener("click", () => {
      if (estado.cofre || estado.estante.length >= 6) return;
      estado.estante.push(livro.id);
      salvar();
      renderEstante();
    });
    lista.append(b);
  }
  if (!fora.length && !estado.cofre) {
    const p = document.createElement("p");
    p.className = "modal__pe";
    p.textContent = estado.livros.size < 6 ? "Ainda faltam livros no Arquivo." : "Todos os livros estão na estante.";
    lista.append(p);
  }
  const status = $("#estante-status");
  if (estado.cofre) status.textContent = "Sequência aceita. O cofre está aberto e a chave está com você.";
  else if (estado.estante.length < 6) status.textContent = `Faltam ${6 - estado.estante.length} livros na estante.`;
  else if (estanteCorreta()) status.textContent = `A sequência fecha: ${estado.estante.map((id) => livroPorId(id)?.carimbo).join(" · ")}.`;
  else status.textContent = "A estante recusa esta ordem. Releia os sobrenomes.";
  const botao = $("#estante-cofre");
  botao.disabled = estado.cofre || !estanteCorreta();
  botao.textContent = estado.cofre ? "COFRE ABERTO" : "ABRIR COFRE";
}

function abrirCofre() {
  if (estado.cofre || !estanteCorreta()) return;
  estado.cofre = true;
  estado.chave = true;
  estado.inventario.add("chave");
  marcarCheckpoint();
  salvar();
  atualizarHud();
  renderEstante();
  toast("O cofre abriu. A chave enferrujada está com você.");
  legenda("A fechadura range. Alguma coisa do outro lado da porta de serviço responde.", 5200);
  nota(95, 0, 1.4, 0.06, "triangle");
  nota(142, 0.2, 1.8, 0.04, "sine");
}

/* ───────────────────────── interação / cenas ───────────────────────── */

function atualizarPrompt() {
  if (estado.tela !== "jogo" || estado.modal || estado.pausa || estado.morto) {
    $("#prompt").hidden = true;
    return;
  }
  const ponto = pontoPerto();
  estado.pontoAtual = ponto;
  if (!ponto) {
    $("#prompt").hidden = true;
    return;
  }
  let texto = "examinar";
  if (ponto.tipo === "item") {
    const livro = LIVROS.find((l) => l.id === ponto.item);
    texto = livro ? `pegar ${livro.titulo}` : "pegar objeto";
  } else if (ponto.tipo === "nota") {
    texto = "ler documento";
  } else if (ponto.tipo === "porta") {
    const bloqueada = ponto.requerCapitulo && estado.capitulo < ponto.requerCapitulo;
    texto = bloqueada ? `${ponto.nome} — selada pelo Arquivo` : `entrar em ${ponto.nome}`;
  } else if (ponto.tipo === "portaTrancada") {
    texto = estado.chave ? "abrir a porta de serviço" : "porta trancada — falta uma chave";
  } else if (ponto.tipo === "portaSelada") {
    texto = `${ponto.nome} — ${ponto.motivo}`;
  } else if (ponto.tipo === "fechadura") {
    texto = estado.codigos.has(ponto.id || ponto.nome) ? `examinar ${ponto.nome} (aberta)` : `abrir ${ponto.nome}`;
  } else if (ponto.tipo === "estante") {
    texto = "examinar a estante";
  } else if (ponto.tipo === "cofre") {
    texto = estado.cofre ? "cofre vazio" : "examinar o cofre";
  } else if (ponto.nome) {
    texto = `examinar ${ponto.nome}`;
  }
  $("#prompt-txt").textContent = texto;
  $("#prompt").hidden = false;
}

function interagir() {
  if (estado.tela !== "jogo" || estado.modal) return;
  const ponto = pontoPerto();
  if (!ponto) {
    toast("Não há nada ao alcance.");
    return;
  }
  estado.ruido = clamp(estado.ruido + 0.12, 0, 1);
  if (ponto.tipo === "item") {
    coletarItem(ponto);
    return;
  }
  if (ponto.tipo === "nota") {
    abrirNota(ponto.nota);
    return;
  }
  if (ponto.tipo === "porta") {
    if (ponto.requerCapitulo && estado.capitulo < ponto.requerCapitulo) {
      toast(`${ponto.nome} ainda está selada. O Arquivo não abre esta ala.`);
      legenda(`A porta de ${ponto.nome} está fria. O batente parece selado por dentro.`, 3800);
      return;
    }
    entrarCena(ponto.destino, ponto.spawn);
    return;
  }
  if (ponto.tipo === "fechadura") {
    if (estado.codigos.has(ponto.id || ponto.nome)) {
      toast(`A fechadura de ${ponto.nome} já está aberta.`);
      return;
    }
    abrirFechadura(ponto);
    return;
  }
  if (ponto.tipo === "portaSelada") {
    toast(`${ponto.nome} está ${ponto.motivo}.`);
    legenda("A maçaneta não cede. Do outro lado, alguém espera que você desista.", 4200);
    return;
  }
  if (ponto.tipo === "portaTrancada") {
    if (estado.chave) completarLivraria();
    else {
      toast("A fechadura exige uma chave enferrujada.");
      legenda("A porta de serviço está trancada. A chave está na Livraria.", 4200);
    }
    return;
  }
  if (ponto.tipo === "estante") {
    abrirEstante();
    return;
  }
  if (ponto.tipo === "cofre") {
    if (estado.cofre) toast("O cofre está vazio. A chave já saiu daqui.");
    else abrirEstante();
    return;
  }
  if (ponto.tipo === "decor") {
    toast(ponto.desc || "Nada de especial.");
    return;
  }
}

function coletarItem(ponto) {
  const chave = chavePonto(ponto);
  if (!chave || estado.pontosColetados.has(chave)) return;
  estado.pontosColetados.add(chave);
  const livro = LIVROS.find((l) => l.id === ponto.item);
  if (livro) {
    estado.livros.add(livro.id);
    estado.inventario.add(livro.id);
    toast(`LIVRO ${estado.livros.size}/6 — ${livro.titulo} · ${livro.autor} · carimbo ${livro.carimbo}`, 5200);
    legenda(`<b>LIVRO</b> ${livro.titulo} — ${livro.autor}, ${livro.ano}. Carimbo ${livro.carimbo}.`, 5200);
    nota(380 + estado.livros.size * 22, 0, 0.18, 0.028, "triangle");
    marcarCheckpoint();
    salvar();
    atualizarHud();
  }
}

function entrarCena(destino, spawn) {
  if (!MAPAS[destino]) return;
  const anterior = MAPAS[estado.cena];
  estado.cena = destino;
  estado.player = { x: spawn.x, y: spawn.y, dir: spawn.dir ?? -Math.PI / 2 };
  marcarVisitados();
  marcarCheckpoint();
  salvar();
  atualizarHud();
  $("#prompt").hidden = true;
  if (estado.cacada && MAPAS[destino].seguro) {
    pararCaca(false);
    legenda("A porta fecha. O som dele para do outro lado. Ele não entra.", 3800);
  }
  if (anterior.seguro && estado.chave && !estado.final && destino === "atrio") {
    if (estado.cacada && estado.ele.ativo) iniciarCaca();
    else iniciarCacada();
  }
  estado.ruido = 0.05;
}

function abrirFechadura(ponto) {
  estado.fechaduraAtual = ponto;
  $("#codigo-titulo").textContent = ponto.nome;
  $("#codigo-dica").textContent = ponto.dica || "O Arquivo não oferece mais pistas.";
  $("#codigo-status").textContent = "";
  $("#codigo-input").value = "";
  $("#codigo-input").placeholder = "— ".repeat(String(ponto.codigo).length).trim();
  abrirModal("codigo");
  setTimeout(() => $("#codigo-input")?.focus({ preventScroll: true }), 60);
}

function testarCodigo(evento) {
  evento?.preventDefault();
  const ponto = estado.fechaduraAtual;
  if (!ponto) return;
  const valor = ($("#codigo-input")?.value || "").replace(/\D/g, "");
  const chave = ponto.id || ponto.nome;
  if (valor === String(ponto.codigo)) {
    estado.codigos.add(chave);
    estado.selos.add(chave);
    $("#codigo-status").textContent = "A fechadura cede.";
    resolverFechadura(ponto);
    fecharModal("codigo");
    salvar();
    return;
  }
  $("#codigo-status").textContent = valor.length
    ? "A fechadura recusa. Confira a ordem, não apenas os números."
    : "Digite a sequência.";
  $("#codigo-input").value = "";
  $("#codigo-input").focus();
}

function resolverFechadura(ponto) {
  const chave = ponto.id || ponto.nome;
  if (chave === "enfermaria") {
    estado.capitulo = Math.max(estado.capitulo, 3);
    estado.inventario.add("chave-arquivo");
    toast("Prontuário aberto. A chave do Arquivo Morto está com você.", 5200);
    legenda("CAPÍTULO 03 · O Arquivo Morto aceita visitas. A Enfermaria não fecha atrás de você.", 5200);
  } else if (chave === "arquivo") {
    estado.capitulo = Math.max(estado.capitulo, 4);
    estado.inventario.add("chave-capela");
    toast("A máquina cuspiu uma fita e uma chave. A Capela está aberta.", 5200);
    legenda("CAPÍTULO 04 · A Capela cobra três nomes. O coro já sabe o seu.", 5200);
  } else if (chave === "capela") {
    estado.capitulo = Math.max(estado.capitulo, 5);
    estado.inventario.add("chave-caldeira");
    toast("As três velas acenderam. A Caldeira está aberta.", 5200);
    legenda("CAPÍTULO 05 · A Caldeira mantém o prédio vivo. Ela também está com fome.", 5200);
  } else if (chave === "caldeira") {
    estado.capitulo = Math.max(estado.capitulo, 6);
    estado.inventario.add("chave-quarto");
    toast("A pressão cedeu. O Quarto de Carlito está aberto.", 5200);
    legenda("CAPÍTULO 06 · O Quarto não guarda o passado. Guarda a próxima sessão.", 5200);
  } else if (chave === "quarto") {
    finalizarJogo();
    return;
  }
  marcarCheckpoint();
  atualizarHud();
  salvar();
}

function completarLivraria() {
  if (estado.capitulo > 1) {
    toast("A Porta de Serviço já está aberta.");
    return;
  }
  estado.portaAberta = true;
  estado.capitulo = 2;
  estado.selos.add("livraria");
  estado.cacada = false;
  estado.ele.ativo = false;
  pararCaca(false);
  marcarCheckpoint();
  salvar();
  toast("A chave abriu a Porta de Serviço. A Enfermaria espera.", 5200);
  legenda("CAPÍTULO 02 · A Enfermaria guarda o que o corpo lembra. Ele continua no Átrio.", 5200);
  entrarCena("enfermaria", MAPAS.enfermaria.spawn);
}

function finalizarJogo() {
  estado.final = true;
  estado.cacada = false;
  estado.ele.ativo = false;
  pararCaca(false);
  estado.tela = "fim";
  $("#fim .tag").textContent = "FIM DO ARQUIVO";
  $("#fim h1").textContent = "A caixa estava vazia.";
  $("#fim p").textContent =
    "Dentro da caixa de fitas havia uma fita em branco e uma fotografia de Carlito adulto, com o rosto coberto por um retângulo de papel. No verso: \"a próxima sessão começa quando você sair\".";
  $("#fim-notas").textContent = String(estado.notasLidas.size);
  $("#fim-mortes").textContent = String(estado.mortes);
  $("#fim").hidden = false;
  $("#hud").hidden = true;
  $("#prompt").hidden = true;
  document.exitPointerLock?.();
  marcarCheckpoint();
  salvar();
  try {
    window.parent?.postMessage({ tipo: "carlito:completo" }, "*");
  } catch { /* iframe isolado */ }
  nota(82, 0, 3.2, 0.08, "sine");
  nota(123, 0.3, 2.6, 0.04, "triangle");
}

/* ───────────────────────── IA ───────────────────────── */

function posicaoLivreLonge(min = 8) {
  const m = mapa();
  const livres = [];
  for (let y = 1; y < m.mapa.length - 1; y += 1) {
    for (let x = 1; x < m.mapa[0].length - 1; x += 1) {
      if (m.mapa[y][x] !== ".") continue;
      if (Math.hypot(x + 0.5 - estado.player.x, y + 0.5 - estado.player.y) < min) continue;
      livres.push({ x: x + 0.5, y: y + 0.5 });
    }
  }
  return livres[Math.floor(Math.random() * livres.length)] || { x: 1.5, y: 1.5 };
}

function iniciarCacada() {
  if (estado.cacada || !estado.chave || estado.final || estado.tela !== "jogo") return;
  if (estado.cena !== "atrio") return;
  const p = posicaoLivreLonge(8);
  estado.cacada = true;
  estado.ele = { ativo: true, x: p.x, y: p.y, modo: "patrulha", alvo: null, cooldown: 1.5, boost: 0 };
  estado.parado = { ativo: false, t: 0, quebrou: false, cooldown: 15 };
  legenda("<b>ELE</b> O corredor mudou de temperatura. Alguma coisa acordou.", 4600);
  toast("A caçada começou. Ele está no Átrio.", 4200);
  iniciarCaca();
  if (audio.ctx) {
    clearTimeout(audio.coracaoTimer);
    heartbeat();
  }
}

function atualizarEle(dt) {
  if (!estado.cacada || !estado.ele.ativo || estado.tela !== "jogo" || estado.cena !== "atrio") return;
  const ele = estado.ele;
  ele.cooldown = Math.max(0, ele.cooldown - dt);
  ele.boost = Math.max(0, ele.boost - dt);
  atualizarCaca();
  const d = dist(estado.player, ele);

  if (estado.parado.ativo) {
    estado.parado.t -= dt;
    if (TECLAS.has("f") || TECLAS.has("b") || TECLAS.has("l") || TECLAS.has("r")) {
      estado.parado.quebrou = true;
    }
    if (estado.parado.t <= 0) {
      estado.parado.ativo = false;
      if (estado.parado.quebrou) {
        ele.boost = 4;
        ele.modo = "caca";
        legenda("<b>ELE</b> Você se moveu.", 2800);
        toast("Você se moveu. Ele vai mais rápido.", 3000);
      } else {
        const p = posicaoLivreLonge(8);
        ele.x = p.x;
        ele.y = p.y;
        ele.modo = "patrulha";
        legenda("<b>ELE</b> Bom garoto.", 2800);
      }
      estado.parado.cooldown = 14;
    }
    return;
  }

  const visto = d < 10.5 && semParede(estado.player.x, estado.player.y, ele.x, ele.y);
  const ouviu = estado.ruido > 0.35 && d < 8.5;
  if ((visto || ouviu) && ele.modo !== "caca") {
    ele.modo = "caca";
    ele.boost = Math.max(ele.boost, 1.2);
    legenda("<b>ELE</b> Não era para você estar aqui.", 3600);
  }

  if (ele.modo === "caca" && visto && d < 5.5 && ele.cooldown <= 0 && !estado.parado.ativo) {
    estado.parado = { ativo: true, t: 2.4, quebrou: false, cooldown: 17 };
    ele.modo = "escuta";
    ele.cooldown = 4;
    legenda("<b>ELE</b> NÃO SE MOVA.", 2800);
    toast("Pare de andar. Não faça barulho.", 3000);
    return;
  }

  if (d < 0.72) {
    morrer();
    return;
  }

  let alvoX = ele.x;
  let alvoY = ele.y;
  if (ele.modo === "caca") {
    const alvo = proximoPasso(Math.floor(ele.x), Math.floor(ele.y), Math.floor(estado.player.x), Math.floor(estado.player.y));
    if (alvo) { alvoX = alvo.x + 0.5; alvoY = alvo.y + 0.5; }
  } else {
    if (!ele.alvo || dist(ele, ele.alvo) < 0.5) {
      const m = MAPAS.atrio;
      let tentativas = 0;
      do {
        ele.alvo = { x: 1.5 + Math.random() * (m.mapa[0].length - 3), y: 1.5 + Math.random() * (m.mapa.length - 3) };
        tentativas += 1;
      } while ((parede(Math.floor(ele.alvo.x), Math.floor(ele.alvo.y)) || dist(ele.alvo, estado.player) < 4) && tentativas < 30);
    }
    const alvo = proximoPasso(Math.floor(ele.x), Math.floor(ele.y), Math.floor(ele.alvo.x), Math.floor(ele.alvo.y));
    if (alvo) { alvoX = alvo.x + 0.5; alvoY = alvo.y + 0.5; }
  }
  const dx = alvoX - ele.x;
  const dy = alvoY - ele.y;
  const len = Math.hypot(dx, dy) || 1;
  const vel = ele.modo === "caca" ? 1.55 + (ele.boost > 0 ? 0.6 : 0) : 0.72;
  ele.x += (dx / len) * vel * dt;
  ele.y += (dy / len) * vel * dt;
  estado.ruido = Math.max(0, estado.ruido - dt * 0.38);
}

function morrer() {
  if (estado.tela === "morte") return;
  estado.tela = "morte";
  estado.morto = true;
  estado.mortes += 1;
  pararCaca(false);
  $("#morte-sub").textContent = [
    "O corredor ficou quieto. Seu nome continua na ficha.",
    "Ele não corre. Ele só sabe onde você vai estar.",
    "A luz da Livraria continua acesa. Você não chegou a tempo.",
  ][estado.mortes % 3];
  $("#morte").hidden = false;
  $("#hud").hidden = true;
  $("#prompt").hidden = true;
  $("#mira").hidden = true;
  document.exitPointerLock?.();
  salvar();
  ruido(1.4, 0.6, 900);
  nota(31, 0, 2.2, 0.14, "sawtooth");
}

function renascer() {
  const cp = estado.checkpoint;
  if (cp && MAPAS[cp.cena]) {
    estado.cena = cp.cena;
    estado.player = { ...cp.player };
  } else {
    estado.cena = "atrio";
    estado.player = { ...MAPAS.atrio.spawn };
  }
  estado.tela = "jogo";
  estado.morto = false;
  estado.cacada = false;
  estado.ele.ativo = false;
  estado.parado = { ativo: false, t: 0, quebrou: false, cooldown: 12 };
  estado.ruido = 0;
  $("#morte").hidden = true;
  $("#hud").hidden = false;
  $("#mira").hidden = false;
  atualizarHud();
  if (estado.chave && !estado.final && estado.cena === "atrio") setTimeout(iniciarCacada, 1300);
  setTimeout(() => canvas.focus?.({ preventScroll: true }), 50);
}

/* ───────────────────────── entrada ───────────────────────── */

function lerEntrada(dt) {
  if (estado.tela !== "jogo" || estado.modal) return;
  const p = estado.player;
  let mx = 0;
  let my = 0;
  const fx = Math.cos(p.dir);
  const fy = Math.sin(p.dir);
  const lx = Math.cos(p.dir + Math.PI / 2);
  const ly = Math.sin(p.dir + Math.PI / 2);
  if (TECLAS.has("f")) { mx += fx; my += fy; }
  if (TECLAS.has("b")) { mx -= fx; my -= fy; }
  if (TECLAS.has("l")) { mx -= lx; my -= ly; }
  if (TECLAS.has("r")) { mx += lx; my += ly; }
  if (mx || my) {
    const len = Math.hypot(mx, my);
    estado.correndo = TECLAS.has("correr");
    const vel = CFG.velocidade * (estado.correndo ? CFG.corrida / CFG.velocidade : 1);
    const vx = (mx / len) * vel * dt;
    const vy = (my / len) * vel * dt;
    if (podeAndar(p.x + vx, p.y)) p.x += vx;
    if (podeAndar(p.x, p.y + vy)) p.y += vy;
    estado.andando += dt;
    estado.ruido = clamp(estado.ruido + dt * (estado.correndo ? 0.32 : 0.09), 0, 1);
    if (estado.andando > (estado.correndo ? 0.32 : 0.48)) {
      estado.andando = 0;
      passo(estado.correndo);
      marcarVisitados();
    }
  } else {
    estado.correndo = false;
    estado.andando = 0;
  }
  if (TECLAS.has("girar_l")) p.dir -= CFG.giro * dt;
  if (TECLAS.has("girar_r")) p.dir += CFG.giro * dt;
  p.dir = (p.dir + Math.PI * 2) % (Math.PI * 2);
  estado.ruido = Math.max(0, estado.ruido - dt * 0.12);
}

function loop(agora) {
  const dt = Math.min(0.05, (agora - loop.ultimo) / 1000 || 0.016);
  loop.ultimo = agora;
  estado.dt = dt;
  estado.tempo += dt;
  if (estado.tela === "jogo") {
    lerEntrada(dt);
    atualizarEle(dt);
    atualizarPrompt();
    atualizarHud();
  }
  desenhar();
  requestAnimationFrame(loop);
}
loop.ultimo = performance.now();

/* ───────────────────────── eventos ───────────────────────── */

function iniciarJogo(continuar = false) {
  iniciarAudio();
  pararTema();
  if (continuar && carregarSave()) {
    // estado já restaurado
  } else {
    novoJogo();
  }
  $("#menu").hidden = true;
  $("#hud").hidden = false;
  $("#mira").hidden = false;
  $("#prompt").hidden = true;
  $("#pausa").hidden = true;
  $("#morte").hidden = true;
  $("#fim").hidden = true;
  if (matchMedia("(pointer: coarse)").matches || innerWidth < 760) $("#touch").hidden = false;
  estado.tela = "jogo";
  estado.iniciado = true;
  atualizarHud();
  if (estado.chave && !estado.final && estado.cena === "atrio" && !estado.cacada) {
    setTimeout(iniciarCacada, 1600);
  }
  setTimeout(() => canvas.focus?.({ preventScroll: true }), 80);
}

function pausar() {
  if (estado.tela !== "jogo") return;
  estado.tela = "pausa";
  $("#pausa").hidden = false;
  $("#hud").hidden = true;
  $("#prompt").hidden = true;
  document.exitPointerLock?.();
}

function continuarJogo() {
  estado.tela = "jogo";
  $("#pausa").hidden = true;
  $("#hud").hidden = false;
  atualizarHud();
  setTimeout(() => canvas.focus?.({ preventScroll: true }), 50);
}

function reiniciar() {
  try { localStorage.removeItem(CFG.save); } catch { /* */ }
  location.reload();
}

function postarSaida() {
  try { window.parent?.postMessage({ tipo: "carlito:sair" }, "*"); } catch { /* */ }
  if (window.parent === window) {
    $("#fim").hidden = true;
    $("#menu").hidden = false;
    estado.tela = "menu";
    estado.iniciado = false;
    $("#hud").hidden = true;
    $("#mira").hidden = true;
    iniciarTemaMenu();
  }
}

$("#btn-entrar").addEventListener("click", () => iniciarJogo(false));
$("#btn-continuar-menu").addEventListener("click", () => iniciarJogo(true));
$("#btn-como-jogar").addEventListener("click", () => {
  const el = $("#como-jogar");
  el.hidden = !el.hidden;
});
$("#btn-trilha")?.addEventListener("click", () => {
  iniciarTemaMenu();
  $("#btn-trilha").textContent = audio.temaTimer ? "TRILHA LIGADA" : "TOCAR TRILHA";
});
$("#btn-continuar").addEventListener("click", continuarJogo);
$("#btn-reiniciar").addEventListener("click", reiniciar);
$("#btn-sair").addEventListener("click", postarSaida);
$("#btn-renascer").addEventListener("click", renascer);
$("#btn-fim").addEventListener("click", postarSaida);
$("#btn-inventario").addEventListener("click", () => { renderInventario(); abrirModal("inventario"); });
$("#btn-caderno").addEventListener("click", () => { renderCaderno(); abrirModal("caderno"); });
$("#btn-mapa").addEventListener("click", abrirMapa);
$("#inv-fechar").addEventListener("click", () => fecharModal("inventario"));
$("#caderno-fechar").addEventListener("click", () => fecharModal("caderno"));
$("#mapa-fechar").addEventListener("click", fecharMapa);
$("#nota-fechar").addEventListener("click", () => fecharModal("nota"));
$("#estante-fechar").addEventListener("click", () => fecharModal("estante"));
$("#estante-cofre").addEventListener("click", abrirCofre);
$("#codigo-form")?.addEventListener("submit", testarCodigo);

document.addEventListener("click", (e) => {
  const alvo = e.target.closest("[data-fechar]");
  if (alvo) fecharModal(alvo.dataset.fechar);
});

window.addEventListener("keydown", (e) => {
  const code = e.code;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) e.preventDefault();
  if (estado.tela === "menu") return;
  if (code === "Escape") {
    if (estado.tela === "pausa") { continuarJogo(); return; }
    if (estado.tela === "jogo") {
      if (estado.modal) fecharModal();
      else if (estado.mapaAberto) fecharMapa();
      else pausar();
    }
    return;
  }
  if (estado.tela !== "jogo") return;
  if (estado.modal) return;
  if (code === "KeyI") { renderInventario(); abrirModal("inventario"); return; }
  if (code === "KeyJ") { renderCaderno(); abrirModal("caderno"); return; }
  if (code === "KeyM") { abrirMapa(); return; }
  if (code === "KeyE" || code === "Space") { interagir(); return; }
  if (code === "ShiftLeft" || code === "ShiftRight") { TECLAS.add("correr"); return; }
  if (code === "KeyW" || code === "ArrowUp") TECLAS.add("f");
  if (code === "KeyS" || code === "ArrowDown") TECLAS.add("b");
  if (code === "KeyA") TECLAS.add("l");
  if (code === "KeyD") TECLAS.add("r");
  if (code === "ArrowLeft") TECLAS.add("girar_l");
  if (code === "ArrowRight") TECLAS.add("girar_r");
});

window.addEventListener("keyup", (e) => {
  const code = e.code;
  if (code === "ShiftLeft" || code === "ShiftRight") TECLAS.delete("correr");
  if (code === "KeyW" || code === "ArrowUp") TECLAS.delete("f");
  if (code === "KeyS" || code === "ArrowDown") TECLAS.delete("b");
  if (code === "KeyA") TECLAS.delete("l");
  if (code === "KeyD") TECLAS.delete("r");
  if (code === "ArrowLeft") TECLAS.delete("girar_l");
  if (code === "ArrowRight") TECLAS.delete("girar_r");
});

window.addEventListener("blur", () => TECLAS.clear());

canvas.addEventListener("click", () => {
  if (estado.tela !== "jogo" || estado.modal) return;
  canvas.requestPointerLock?.();
});

document.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement === canvas && estado.tela === "jogo" && !estado.modal) {
    estado.player.dir += e.movementX * 0.0013;
  }
});

document.querySelectorAll("[data-move]").forEach((b) => {
  const code = { f: "f", b: "b", l: "l", r: "r" }[b.dataset.move];
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); TECLAS.add(code); });
  b.addEventListener("pointerup", () => TECLAS.delete(code));
  b.addEventListener("pointercancel", () => TECLAS.delete(code));
});
document.querySelectorAll("[data-turn]").forEach((b) => {
  const code = b.dataset.turn === "l" ? "girar_l" : "girar_r";
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); TECLAS.add(code); });
  b.addEventListener("pointerup", () => TECLAS.delete(code));
  b.addEventListener("pointercancel", () => TECLAS.delete(code));
});
document.querySelectorAll("[data-act='e']").forEach((b) => {
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); interagir(); });
});
const btnRun = document.querySelector("[data-run='1']");
btnRun?.addEventListener("pointerdown", (e) => { e.preventDefault(); TECLAS.add("correr"); });
btnRun?.addEventListener("pointerup", () => TECLAS.delete("correr"));
btnRun?.addEventListener("pointercancel", () => TECLAS.delete("correr"));

/* ───────────────────────── boot ───────────────────────── */

textura("pedra");
textura("estante");
textura("metal");
textura("arquivo");
textura("madeira");
textura("azulejo");
if (existeSave()) {
  $("#btn-continuar-menu").hidden = false;
  $("#btn-entrar").textContent = "NOVO JOGO";
}
atualizarHud();
requestAnimationFrame(loop);

// Ajuda de inspeção só no localhost; não existe no build publicado.
const debug = new URLSearchParams(location.search).has("debug") &&
  /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
if (debug) {
  window.__CARLITO2__ = {
    estado,
    mapa,
    MAPAS,
    iniciarJogo,
    interagir,
    entrarCena,
    iniciarCacada,
    morrer,
    abrirEstante,
    abrirCofre,
    salvar,
    novoJogo,
    posicao(x, y, dir = 0) {
      estado.player.x = x;
      estado.player.y = y;
      estado.player.dir = dir;
      marcarVisitados();
    },
  };
}
