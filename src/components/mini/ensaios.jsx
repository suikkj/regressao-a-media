import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { glitch } from "../../lib/anim.js";
import { Sintonia } from "./Sintonia.jsx";

/* ═══════════════════════════ moldura comum ═══════════════════════════ */

function Moldura({ fase, children, dica }) {
  return (
    <div className="inst ens">
      <header className="inst__head">
        <span className="inst__id">
          {fase.cod} / {fase.func}
        </span>
        <h3 className="inst__title">{fase.nome}</h3>
        {dica ? <p className="inst__desc">{dica}</p> : null}
      </header>
      {children}
    </div>
  );
}

const ok = (msg) => <p className="ens__ok">{msg}</p>;

/* ═════════════════════ 02/07 · ROTEADOR LÓGICO ═════════════════════ */

const OPS = [
  { s: "¬", f: (b) => (b ? 0 : 1), nome: "inverte" },
  { s: "•", f: (b) => b, nome: "mantém" },
  { s: "0", f: () => 0, nome: "zera" },
  { s: "1", f: () => 1, nome: "fixa em 1" },
];

function caminhos(n) {
  const out = [];
  const anda = (i, acc) => {
    if (i === n * n - 1) { out.push([...acc]); return; }
    const r = Math.floor(i / n);
    const c = i % n;
    if (c + 1 < n) anda(i + 1, [...acc, i + 1]);
    if (r + 1 < n) anda(i + n, [...acc, i + n]);
  };
  anda(0, [0]);
  return out;
}

/** Caminho monotônico sorteado (só direita/baixo), para grades grandes. */
function caminhoAleatorio(n) {
  let r = 0;
  let c = 0;
  const cam = [0];
  while (r < n - 1 || c < n - 1) {
    if (r === n - 1) c += 1;
    else if (c === n - 1) r += 1;
    else if (Math.random() < 0.5) c += 1;
    else r += 1;
    cam.push(r * n + c);
  }
  return cam;
}

const aplicar = (cam, celulas, inicial) =>
  cam.reduce((b, i) => OPS[celulas[i]].f(b), inicial);

/**
 * Grade grande: enumerar 155 milhões de caminhos num 16×16 é inviável.
 * Sorteia UM caminho e distribui os operadores para que ele feche a conta —
 * o jogador não precisa achar "o" caminho, precisa achar um que produza o bit.
 */
function gerarMalhaGrande(n, inicial, bloqueado) {
  for (let t = 0; t < 80; t += 1) {
    let caminho = caminhoAleatorio(n);
    if (bloqueado >= 0) {
      let tentativas = 0;
      while (caminho.includes(bloqueado) && tentativas < 40) {
        caminho = caminhoAleatorio(n);
        tentativas += 1;
      }
      if (caminho.includes(bloqueado)) continue;
    }
    const alvoBit = Math.random() < 0.5 ? 1 : 0;
    const celulas = Array.from({ length: n * n }, () => Math.floor(Math.random() * 4));
    celulas[0] = 0; // entrada sempre zera
    celulas[caminho[caminho.length - 2]] = alvoBit ? 3 : 2; // válvula antes da saída
    celulas[caminho[caminho.length - 1]] = 1;              // saída não reescreve
    if (aplicar(caminho, celulas, inicial) !== alvoBit) continue;
    return { celulas, alvoBit, solucao: caminho, n };
  }
  return null;
}

function gerarMalha(n, inicial, bloqueado = -1) {
  if (n > 8) return gerarMalhaGrande(n, inicial, bloqueado);

  const todos = caminhos(n);
  const validos = todos.filter((c) => !c.includes(bloqueado));
  for (let t = 0; t < 600; t += 1) {
    const celulas = Array.from({ length: n * n }, (_, i) =>
      i === 0 ? 0 : Math.floor(Math.random() * 4)
    );
    const alvoBit = Math.random() < 0.5 ? 1 : 0;
    const bons = validos.filter((c) => aplicar(c, celulas, inicial) === alvoBit);
    if (bons.length === 1) return { celulas, alvoBit, solucao: bons[0], n };
  }
  return gerarMalhaGrande(n, inicial, bloqueado);
}

function Malha({ n, inicial, bloqueado, onWin, anima }) {
  const [malha, setMalha] = useState(() => gerarMalha(n, inicial, bloqueado));
  const [cam, setCam] = useState([0]);
  const [erro, setErro] = useState("");
  const fimRef = useRef(false);

  useEffect(() => {
    setMalha(gerarMalha(n, inicial, bloqueado));
    setCam([0]);
    setErro("");
    fimRef.current = false;
  }, [n, inicial, bloqueado]);

  const bit = useMemo(() => malha ? aplicar(cam, malha.celulas, inicial) : 0, [cam, malha, inicial]);
  const ultimo = cam[cam.length - 1];

  const clicar = (i) => {
    if (!malha || fimRef.current) return;
    if (cam.includes(i)) return;
    if (i === 0) return;
    const okv = i === ultimo + 1 || i === ultimo + n;
    if (!okv) {
      setErro("só desce ou avança — a malha não aceita salto");
      glitch(0.4);
      return;
    }
    setErro("");
    const nova = [...cam, i];
    setCam(nova);
    if (i === n * n - 1) {
      const res = aplicar(nova, malha.celulas, inicial);
      if (res === malha.alvoBit && malha.solucao.length === nova.length) {
        fimRef.current = true;
        onWin();
      } else {
        glitch(1);
        setErro(`saída ${res}, esperado ${malha.alvoBit} — o sinal não fecha`);
        setTimeout(() => { setCam([0]); }, 900);
      }
    }
  };

  if (!malha) return <p className="inst__nota">gerando malha…</p>;

  return (
    <>
      <div className="ens__linha">
        <span>entrada <b>{inicial}</b></span>
        <span>saída exigida <b>{malha.alvoBit}</b></span>
        <span>agora <b data-erro={erro ? "1" : "0"}>{bit}</b></span>
        <span>passos <b>{cam.length}/{malha.solucao.length}</b></span>
      </div>

      <div className={`malha malha--${n}`}>
        {malha.celulas.map((op, i) => (
          <button
            key={i}
            type="button"
            className="malha__c"
            data-on={cam.includes(i)}
            data-fim={i === n * n - 1}
            data-ini={i === 0}
            disabled={i === bloqueado}
            onClick={() => clicar(i)}
            aria-label={`célula ${i + 1}, operador ${OPS[op].s}`}
          >
            {i === bloqueado ? "×" : OPS[op].s}
          </button>
        ))}
      </div>

      <div className="ens__rodape">
        <span className="inst__nota" style={{ margin: 0 }}>
          ¬ inverte · • mantém · 0 zera · 1 força um
        </span>
        <button className="btn btn--ghost btn--mini" type="button" onClick={() => { setCam([0]); setErro(""); }}>
          Recomeçar caminho
        </button>
      </div>
      {erro ? <p className="inst__erro">{erro}</p> : null}
      {anima}
    </>
  );
}

export function Roteador({ fase, onWin }) {
  return (
    <Moldura fase={fase} dica="Seis por seis. Não precisa programar: ache um caminho até a saída que produza o bit exigido — cada célula transforma o sinal.">
      <Malha n={6} inicial={1} bloqueado={-1} onWin={onWin} />
    </Moldura>
  );
}

export function RoteadorII({ fase, onWin }) {
  const [inicial, setInicial] = useState(1);
  return (
    <Moldura fase={fase} dica="Dezesseis por dezesseis, uma célula morta e a entrada é sua escolha. Não existe atalho: ache um caminho que feche a conta.">
      <div className="ens__linha">
        <span>entrada</span>
        <button className="btn btn--mini" type="button" data-on={inicial === 0} onClick={() => setInicial(0)}>0</button>
        <button className="btn btn--mini" type="button" data-on={inicial === 1} onClick={() => setInicial(1)}>1</button>
      </div>
      <Malha n={16} inicial={inicial} bloqueado={7} onWin={onWin} />
    </Moldura>
  );
}

/* ═════════════════════ 03 · REPETIÇÃO (sequência) ═════════════════════ */

const RODADAS = [
  { lado: 2, tamanho: 4, janela: 11000 },
  { lado: 3, tamanho: 5, janela: 9500 },
  { lado: 4, tamanho: 6, janela: 8000 },
  { lado: 5, tamanho: 7, janela: 7000 },
];

// Versão do save da fase 03. Subiu junto com a troca das grades: um save
// antigo (5×5–8×8) não pode reabrir com uma sequência de 4 no lugar de 5–7.
const ESQUEMA_ENSAIO3 = 2;

export function Repeticao({ fase, onWin }) {
  const guardado = (() => {
    try {
      const d = JSON.parse(localStorage.getItem("ram.ensaio3.v1") || "null");
      if (!d || d.v !== ESQUEMA_ENSAIO3 || !Array.isArray(d.seq) || d.seq.length === 0) return null;
      const r = Math.min(RODADAS.length - 1, Math.max(0, Number(d.rodada) || 0));
      const cfg = RODADAS[r];
      const seq = d.seq.filter((n) => n >= 0 && n < cfg.lado * cfg.lado);
      if (seq.length !== cfg.tamanho) return null;
      return { rodada: r, seq };
    } catch { return null; }
  })();

  const [estado, setEstado] = useState("pronto");
  const [rodada, setRodada] = useState(guardado ? guardado.rodada : 0);
  const [seq, setSeq] = useState(guardado ? guardado.seq : []);
  const [entrada, setEntrada] = useState([]);
  const [brilho, setBrilho] = useState(null);
  const [restante, setRestante] = useState(0);
  const timers = useRef([]);
  const entradaRef = useRef([]);

  const limpar = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => limpar(), []);

  const sortear = (n, lado) => {
    const s = [];
    let ant = -1;
    while (s.length < n) {
      const c = Math.floor(Math.random() * lado * lado);
      if (c === ant) continue;
      s.push(c); ant = c;
    }
    return s;
  };

  const iniciar = (i, fixa) => {
    const cfg = RODADAS[i];
    const cabe = fixa && fixa.length === cfg.tamanho && fixa.every((n) => n < cfg.lado * cfg.lado);
    const nova = cabe ? fixa : sortear(cfg.tamanho, cfg.lado);
    try {
      localStorage.setItem("ram.ensaio3.v1", JSON.stringify({ v: ESQUEMA_ENSAIO3, rodada: i, seq: nova }));
    } catch { /* modo privado */ }
    setSeq(nova); setEntrada([]); entradaRef.current = [];
    setEstado("mostrando");
    setBrilho(null);
    limpar();
    nova.forEach((c, k) => {
      timers.current.push(setTimeout(() => setBrilho(c), 500 + k * 540));
      timers.current.push(setTimeout(() => setBrilho(null), 500 + k * 540 + 320));
    });
    timers.current.push(setTimeout(() => { setEstado("aguardando"); setRestante(cfg.janela); }, 500 + nova.length * 540 + 120));
  };

  useEffect(() => {
    if (estado !== "aguardando") return undefined;
    const fim = Date.now() + restante;
    const id = setInterval(() => {
      const sobra = fim - Date.now();
      setRestante(Math.max(0, sobra));
      if (sobra <= 0) { clearInterval(id); setEstado("erro"); glitch(0.8); }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  const clicar = (i) => {
    if (estado === "erro") { iniciar(rodada); return; }
    if (estado !== "aguardando") return;
    const atual = [...entradaRef.current, i];
    entradaRef.current = atual;
    setEntrada(atual);
    const pos = atual.length - 1;
    if (atual[pos] !== seq[pos]) { setEstado("erro"); glitch(1.1); return; }
    if (atual.length === seq.length) {
      if (rodada + 1 >= RODADAS.length) {
        setEstado("fim");
        try { localStorage.removeItem("ram.ensaio3.v1"); } catch { /* modo privado */ }
        onWin();
      }
      else {
        // Fecha a janela de input ANTES do intervalo entre rodadas: sem isso o
        // jogador podia clicar nos 700 ms de espera e derrubar a rodada que
        // acabou de acertar.
        setEstado("transicao");
        const p = rodada + 1;
        setRodada(p);
        timers.current.push(setTimeout(() => iniciar(p), 700));
      }
    }
  };

  const cfg = RODADAS[Math.min(rodada, RODADAS.length - 1)];
  const pct = cfg ? (restante / cfg.janela) * 100 : 0;

  return (
    <Moldura fase={fase} dica="Grade fechada: 2×2 com 4 pulsos na primeira rodada, até 5×5 com 7 na última. O nó não espera.">
      <div className="sat sat--amplo">
        <div className="sat__grid" style={{ gridTemplateColumns: `repeat(${cfg.lado}, minmax(0, 1fr))` }}>
          {Array.from({ length: cfg.lado * cfg.lado }, (_, i) => (
            <button key={i} type="button" className="sat__cell"
              data-brilho={brilho === i}
              data-marcado={entrada.includes(i) && estado === "aguardando"}
              onClick={() => clicar(i)} aria-label={`pulso ${i + 1}`} />
          ))}
        </div>
        <div className="sat__painel">
          <div className="sat__linha"><span>RODADA</span><b>{Math.min(rodada + 1, 4)}/4</b></div>
          <div className="sat__linha"><span>PULSOS</span><b>{estado === "fim" ? "—" : cfg.tamanho}</b></div>
          <div className="sat__janela" aria-hidden="true"><i style={{ width: `${estado === "aguardando" ? pct : 0}%` }} /></div>
          <p className="sat__estado" data-estado={estado}>
            {estado === "pronto" && "aguardando conexão"}
            {estado === "mostrando" && "recebendo padrão…"}
            {estado === "aguardando" && "repita agora"}
            {estado === "transicao" && "aceito — próxima rodada"}
            {estado === "erro" && "recusado — clique para repetir a rodada"}
            {estado === "fim" && "SINCRONIA ACEITA"}
          </p>
          {estado === "pronto" && (
            <button className="btn btn--ghost" type="button" onClick={() => iniciar(rodada, seq)}>
              {seq.length ? `Retomar rodada ${rodada + 1}/4` : "Abrir handshake"}
            </button>
          )}
          {estado === "erro" && <button className="btn btn--ghost" type="button" onClick={() => iniciar(rodada)}>Reiniciar rodada</button>}
        </div>
      </div>
    </Moldura>
  );
}

/* ═════════════════════ 04 · FILTRO (ganho/limiar) ═════════════════════ */

const FRASE = "A CHAVE NAO ESTA AQUI";

export function Filtro({ fase, onWin }) {
  const ref = useRef(null);
  const [limiar, setLimiar] = useState(20);
  const [ganho, setGanho] = useState(0.6);
  const [lido, setLido] = useState(false);
  const [alvo, setAlvo] = useState({ l: 232, g: 9 });
  const [lock, setLock] = useState(0);
  const mascarRef = useRef(null);
  const ruidoRef = useRef(null);
  const limiarRef = useRef(limiar);
  const ganhoRef = useRef(ganho);
  const dentroMsRef = useRef(0);
  const fimRef = useRef(false);
  const winRef = useRef(onWin);
  winRef.current = onWin;
  limiarRef.current = limiar;
  ganhoRef.current = ganho;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const W = 460, H = 110;
    c.width = W; c.height = H;

    if (!mascarRef.current) {
      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const g = off.getContext("2d");
      g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff";
      g.font = "bold 22px 'IBM Plex Mono', monospace";
      g.textAlign = "center";
      g.fillText(FRASE, W / 2, H / 2 + 8);
      mascarRef.current = off.getContext("2d").getImageData(0, 0, W, H).data;
      const n = new Uint8Array(W * H);
      for (let i = 0; i < n.length; i += 1) n[i] = Math.random() * 220;
      ruidoRef.current = n;
    }

    const mask = mascarRef.current;
    const ruido = ruidoRef.current;
    // A clareza depende de quão perto o ajuste está do alvo que se move.
    const perto = Math.max(0, 1 - Math.abs(limiar - alvo.l) / 18 - Math.abs(ganho - alvo.g) / 2.8);
    const clareza = 0.25 + 0.75 * perto;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(W, H);
    for (let i = 0, p = 0; i < W * H; i += 1, p += 4) {
      const m = mask[p] / 255;
      const bruto = Math.min(255, ruido[i] + m * 235 * clareza);
      const v = Math.max(0, Math.min(255, (bruto - limiar) * ganho));
      img.data[p] = v * 0.95;
      img.data[p + 1] = v * 0.84;
      img.data[p + 2] = v * 0.55;
      img.data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [limiar, ganho, alvo]);

  // O alvo percorre uma órbita lenta dentro da faixa legível. O jogador não vê
  // o número: vê a frase abrir e precisa manter o ajuste nela.
  useEffect(() => {
    const id = setInterval(() => {
      const t = performance.now() / 1000;
      const novo = {
        l: 232 + 9 * Math.sin(t / 2.4),
        g: 9 + 2.2 * Math.sin(t / 3.3 + 1),
      };
      setAlvo(novo);

      const dentro =
        Math.abs(limiarRef.current - novo.l) <= 9 &&
        Math.abs(ganhoRef.current - novo.g) <= 1.4;
      // um deslize curto não zera a sustentação; um deslize longo, sim.
      dentroMsRef.current = dentro
        ? dentroMsRef.current + 160
        : Math.max(0, dentroMsRef.current - 480);
      setLock(Math.min(1, dentroMsRef.current / 3200));

      if (dentroMsRef.current >= 3200 && !fimRef.current) {
        fimRef.current = true;
        setLido(true);
        winRef.current();
      }
    }, 160);
    return () => clearInterval(id);
  }, []);

  return (
    <Moldura fase={fase} dica="O ponto de escuta se move. Persiga a frase até ela ficar nítida e sustente por três segundos — encostar não basta.">
      <div className="filtro">
        <canvas ref={ref} className="esp__canvas" aria-label="Sinal filtrado" />
        <div className="filtro__ctrl">
          <label>
            limiar <b>{limiar}</b>
            <input type="range" min="0" max="255" step="1" value={limiar} onChange={(e) => setLimiar(Number(e.target.value))} />
          </label>
          <label>
            ganho <b>{ganho.toFixed(2)}</b>
            <input type="range" min="0.30" max="16.00" step="0.10" value={ganho} onChange={(e) => setGanho(Number(e.target.value))} />
          </label>
          <div className="filtro__lock" aria-label="sustentação do sinal">
            <i style={{ width: `${lock * 100}%` }} />
          </div>
        </div>
      </div>
      {lido ? ok("frase estabilizada — registrada no índice") : null}
    </Moldura>
  );
}

/* ═════════════════════ 05 · SONAR (busca espacial) ═════════════════════ */

const N5 = 8;
const SONDAS = 30;

/**
 * Labirinto com caminho garantido: sorteia a saída no quadrante inferior e
 * abre um caminho monotônico até ela. As paredes são sorteadas fora desse
 * caminho — o jogador vê o destino, não a rota.
 */
function gerarSonar() {
  const inicio = 0;
  const sr = 4 + Math.floor(Math.random() * 4);
  const sc = 4 + Math.floor(Math.random() * 4);
  const saida = sr * N5 + sc;

  let r = 0;
  let c = 0;
  const caminho = [0];
  while (r < sr || c < sc) {
    if (r === sr) c += 1;
    else if (c === sc) r += 1;
    else if (Math.random() < 0.5) c += 1;
    else r += 1;
    caminho.push(r * N5 + c);
  }
  const abertas = new Set(caminho);

  const paredes = new Set();
  while (paredes.size < 13) {
    const cel = Math.floor(Math.random() * N5 * N5);
    if (cel === inicio || cel === saida || abertas.has(cel)) continue;
    paredes.add(cel);
  }
  return { inicio, saida, paredes };
}

export function Sonar({ fase, onWin }) {
  const [mapa, setMapa] = useState(() => gerarSonar());
  const [pos, setPos] = useState(0);
  const [ecos, setEcos] = useState({ 0: "origem" });
  const [usados, setUsados] = useState(0);
  const [aviso, setAviso] = useState("");
  const [fim, setFim] = useState(false);

  const mover = (i) => {
    if (fim || usados >= SONDAS) return;
    // Adjacência de verdade: sem atravessar a borda da linha.
    const vizinho =
      i === pos - N5 ||
      i === pos + N5 ||
      (i === pos - 1 && pos % N5 !== 0) ||
      (i === pos + 1 && pos % N5 !== N5 - 1);
    if (!vizinho) return;

    setUsados((u) => u + 1);
    if (mapa.paredes.has(i)) {
      setEcos((e) => ({ ...e, [i]: "parede" }));
      setAviso("parede — a sonda morre no eco");
      glitch(0.35);
      return;
    }
    setAviso("");
    setPos(i);
    setEcos((e) => ({ ...e, [i]: i === mapa.saida ? "saida" : "passo" }));
    if (i === mapa.saida) { setFim(true); onWin(); }
  };

  return (
    <Moldura fase={fase} dica={`A saída está no mapa. O caminho, não: cada parede só aparece quando a sonda bate nela. ${SONDAS} sondas.`}>
      <div className="ens__linha">
        <span>sondas <b data-erro={usados > SONDAS - 8 ? "1" : "0"}>{SONDAS - usados}</b></span>
        <span>posição <b>{String.fromCharCode(65 + (pos % N5))}{(Math.floor(pos / N5) + 1)}</b></span>
        <span>saída <b>{String.fromCharCode(65 + (mapa.saida % N5))}{(Math.floor(mapa.saida / N5) + 1)}</b></span>
      </div>
      <div className="malha malha--8">
        {Array.from({ length: N5 * N5 }, (_, i) => (
          <button key={i} type="button" className="malha__c sonar__c"
            data-on={i === pos} data-eco={i === mapa.saida ? "saida" : ecos[i] || ""}
            onClick={() => mover(i)} aria-label={`célula ${i + 1}`}>
            {i === pos ? "◉" : i === mapa.saida ? "★" : ecos[i] === "parede" ? "×" : ecos[i] ? "·" : ""}
          </button>
        ))}
      </div>
      <div className="ens__rodape">
        <span className="inst__nota" style={{ margin: 0 }}>
          {aviso || "clique numa célula vizinha para sondar"}
        </span>
        <button className="btn btn--ghost btn--mini" type="button" onClick={() => { setMapa(gerarSonar()); setPos(0); setEcos({ 0: "origem" }); setUsados(0); setFim(false); setAviso(""); }}>
          Novo labirinto
        </button>
      </div>
      {fim ? ok("saída encontrada com o mapa incompleto — é assim que se joga") : null}
    </Moldura>
  );
}

/* ═════════════════════ 06 · DEDUÇÃO (cofre) ═════════════════════ */

const SIMB = ["●", "▲", "■", "◆", "★", "✚"];
function gerarCodigo() {
  const pool = [...SIMB];
  const out = [];
  for (let i = 0; i < 5; i += 1) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}

export function Deducao({ fase, onWin }) {
  const [alvo] = useState(() => gerarCodigo());
  const [palpite, setPalpite] = useState([]);
  const [tentativas, setTentativas] = useState([]);
  const [fim, setFim] = useState(false);

  const escolher = (s) => {
    if (fim || palpite.includes(s) || palpite.length >= 5) return;
    setPalpite([...palpite, s]);
  };

  const enviar = () => {
    if (palpite.length !== 5) return;
    let exatos = 0;
    let deslocados = 0;
    palpite.forEach((s, i) => {
      if (s === alvo[i]) exatos += 1;
      else if (alvo.includes(s)) deslocados += 1;
    });
    const novo = [...tentativas, { p: [...palpite], exatos, deslocados }];
    setTentativas(novo);
    setPalpite([]);
    if (exatos === 5) { setFim(true); onWin(); }
    else if (novo.length >= 7) { glitch(1.2); }
  };

  return (
    <Moldura fase={fase} dica="Cinco discos, seis símbolos, sem repetição. Exato = símbolo certo no lugar certo. Deslocado = certo no lugar errado. Sete tentativas.">
      <div className="ens__linha">
        <span>tentativas <b data-erro={tentativas.length >= 6 ? "1" : "0"}>{tentativas.length}/7</b></span>
        <span>palpite <b>{palpite.join(" ") || "—"}</b></span>
      </div>

      <div className="cofre__simb">
        {SIMB.map((s) => (
          <button key={s} type="button" className="cofre__b" disabled={palpite.includes(s) || fim} onClick={() => escolher(s)}>{s}</button>
        ))}
        <button className="btn btn--mini" type="button" onClick={() => setPalpite([])}>limpar</button>
        <button className="btn btn--mini" type="button" onClick={enviar} disabled={palpite.length !== 5 || fim}>testar</button>
      </div>

      <ol className="cofre__hist">
        {tentativas.map((t, i) => (
          <li key={i}>
            <span className="mono">{t.p.join(" ")}</span>
            <span className="cofre__fb" data-perto={t.exatos >= 4 ? "1" : "0"}>
              {t.exatos} {t.exatos === 1 ? "exato" : "exatos"} · {t.deslocados}{" "}
              {t.deslocados === 1 ? "deslocado" : "deslocados"}
            </span>
          </li>
        ))}
      </ol>
      {fim ? ok("cofre aberto") : null}
      {!fim && tentativas.length >= 7 ? <p className="inst__erro">tentativas esgotadas — recarregue a fase para tentar outro código</p> : null}
    </Moldura>
  );
}

/* ═════════════════════ 08 · SINCRONIA (tempo real) ═════════════════════ */

const CANAIS = [
  { nome: "eixo A", vel: 30 },
  { nome: "eixo B", vel: 42 },
  { nome: "eixo C", vel: 54 },
  { nome: "eixo D", vel: 66 },
];

const TOL = 14;          // janela de acerto, em graus
const PRESO_MS = 6000;   // quanto tempo cada eixo fica travado

export function Sincronia({ fase, onWin }) {
  const [angulos, setAngulos] = useState([0, 90, 180, 270]);
  const [travados, setTravados] = useState([0, 0, 0, 0]);
  const [restantes, setRestantes] = useState([0, 0, 0, 0]);
  const [erro, setErro] = useState("");
  const [fim, setFim] = useState(false);

  const angRef = useRef(angulos);
  const travRef = useRef([0, 0, 0, 0]);
  const winRef = useRef(onWin);
  const fimRef = useRef(false);
  winRef.current = onWin;

  useEffect(() => {
    if (fim) return undefined;
    let raf = 0;
    let ultimo = performance.now();

    const passo = (agora) => {
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      const agoraMs = performance.now();
      let destravou = false;

      const proximos = angRef.current.map((v, k) => {
        const t = travRef.current[k];
        if (t) {
          if (agoraMs - t >= PRESO_MS) {
            travRef.current[k] = 0;
            destravou = true;
            return 0; // volta ao topo e retoma o giro
          }
          return v;
        }
        return (v + CANAIS[k].vel * dt) % 360;
      });

      angRef.current = proximos;
      setAngulos(proximos);
      if (destravou) {
        setTravados([...travRef.current]);
        setErro("um eixo destravou — a janela fechou");
        glitch(0.4);
      }
      raf = requestAnimationFrame(passo);
    };

    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [fim]);

  useEffect(() => {
    const id = setInterval(() => {
      const agora = performance.now();
      setRestantes(travRef.current.map((t) => (t ? Math.max(0, PRESO_MS - (agora - t)) : 0)));
    }, 100);
    return () => clearInterval(id);
  }, []);

  const tentar = (k) => {
    if (fimRef.current || travRef.current[k]) return;
    const ang = angRef.current[k];
    const dentro = ang < TOL || ang > 360 - TOL;
    if (!dentro) {
      const fora = Math.min(ang, 360 - ang);
      setErro(`${CANAIS[k].nome} passou a ${Math.round(fora)}° da marca`);
      glitch(0.5);
      return;
    }
    travRef.current[k] = performance.now();
    // Antes de checar a vitória, derruba travas que já venceram entre frames.
    const agora = performance.now();
    let expirou = false;
    const atuais = travRef.current.map((t) => {
      if (t && agora - t >= PRESO_MS) { expirou = true; return 0; }
      return t;
    });
    travRef.current = atuais;
    setTravados([...atuais]);
    if (expirou) {
      setErro("um eixo destravou — a janela fechou");
      return;
    }
    setErro("");
    if (atuais.every(Boolean)) {
      fimRef.current = true;
      setFim(true);
      winRef.current();
    }
  };

  const presos = travados.filter(Boolean).length;

  return (
    <Moldura fase={fase} dica="Cada eixo fica travado por 6 segundos e destrava sozinho. Acerte os quatro na mesma janela — o primeiro clique é o relógio.">
      <div className="sinc">
        {CANAIS.map((c, k) => {
          const ang = angulos[k];
          const perto = ang < TOL || ang > 360 - TOL;
          const preso = travados[k] > 0;
          return (
            <div key={c.nome} className="sinc__eixo">
              <button
                type="button"
                className="sinc__mostrador"
                data-perto={perto}
                data-preso={preso}
                onClick={() => tentar(k)}
                aria-label={`travar ${c.nome}`}
                disabled={preso || fim}
              >
                <i style={{ transform: `rotate(${ang}deg)` }} />
                <b />
              </button>
              <span className="label">{c.nome}</span>
              <span className="sinc__st">{preso ? `${(restantes[k] / 1000).toFixed(1)}s` : `${Math.round(c.vel)}°/s`}</span>
              <div className="sinc__timer" aria-hidden="true">
                <i style={{ width: `${preso ? (restantes[k] / PRESO_MS) * 100 : 0}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="ens__linha">
        <span>travados <b>{presos}/4</b></span>
        <span>{erro || (fim ? "em fase" : "clique na marca")}</span>
      </div>
      {fim ? ok("quatro eixos em fase — acesso forçado concedido") : null}
    </Moldura>
  );
}

export const ENSAIOS = {
  1: Sintonia,
  2: Roteador,
  3: Repeticao,
  4: Filtro,
  5: Sonar,
  6: Deducao,
  7: RoteadorII,
  8: Sincronia,
};
