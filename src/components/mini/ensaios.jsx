import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { glitch } from "../../lib/anim.js";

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

/* ═════════════════ 01 · SINTONIA — estática que cresce ═════════════════ */

const FM_MIN = 87.5;
const FM_MAX = 108.0;
const FM_ALVO = 103.7;

export function Sintonia({ fase, onWin }) {
  const [ligado, setLigado] = useState(false);
  const [freq, setFreq] = useState(91.0);
  const [forca, setForca] = useState(0);
  const [travado, setTravado] = useState(false);
  const ctxRef = useRef(null);
  const nosRef = useRef(null);
  const jaRef = useRef(false);

  const desligar = useCallback(() => {
    const n = nosRef.current;
    if (n && ctxRef.current) {
      try {
        n.master.gain.linearRampToValueAtTime(0, ctxRef.current.currentTime + 0.15);
        setTimeout(() => {
          try { n.tom.stop(); n.ruido.stop(); } catch { /* já parado */ }
          ctxRef.current?.close();
        }, 200);
      } catch { /* contexto morto */ }
    }
    nosRef.current = null;
    ctxRef.current = null;
    setLigado(false);
  }, []);

  useEffect(() => () => desligar(), [desligar]);

  const ligar = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      ctxRef.current = ctx;

      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
      const ruido = ctx.createBufferSource();
      ruido.buffer = buf;
      ruido.loop = true;

      const banda = ctx.createBiquadFilter();
      banda.type = "bandpass";
      banda.Q.value = 1.2;
      const gRuido = ctx.createGain();
      gRuido.gain.value = 0.02;

      const tom = ctx.createOscillator();
      tom.type = "sine";
      tom.frequency.value = 660;
      const gTom = ctx.createGain();
      gTom.gain.value = 0;

      const master = ctx.createGain();
      master.gain.value = 0;

      ruido.connect(banda).connect(gRuido).connect(master);
      tom.connect(gTom).connect(master);
      master.connect(ctx.destination);
      ruido.start();
      tom.start();
      master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.5);

      nosRef.current = { ruido, banda, gRuido, tom, gTom, master };
      setLigado(true);
    } catch {
      /* sem áudio */
    }
  };

  useEffect(() => {
    const n = nosRef.current;
    if (!n || !ctxRef.current) return;
    const t = ctxRef.current.currentTime;
    const d = Math.abs(freq - FM_ALVO);
    const prox = Math.max(0, 1 - d / 8);
    setForca(Math.round(prox * 100));

    // A estática CRESCE conforme se aproxima (pedido do autor).
    n.gRuido.gain.setTargetAtTime(0.015 + 0.5 * prox ** 2.2, t, 0.05);
    n.banda.frequency.setTargetAtTime(300 + prox * 2400, t, 0.05);
    n.gTom.gain.setTargetAtTime(d <= 0.06 ? 0.1 : 0, t, 0.02);

    if (d <= 0.06 && !jaRef.current) {
      jaRef.current = true;
      setTravado(true);
      n.gRuido.gain.setTargetAtTime(0, t, 0.05);
      onWin({ usuario: "server-projeto-ram" });
    }
  }, [freq, onWin]);

  return (
    <Moldura fase={fase} dica="A estática fica mais alta quanto mais perto você está. Quando ela sumir, você achou.">
      <div className="radio">
        <div className="radio__dial">
          <div className="radio__num">
            {freq.toFixed(1)}
            <span>MHz</span>
          </div>
          <div className="radio__sig" aria-hidden="true">
            <i style={{ width: `${forca}%` }} data-quente={forca > 80} />
          </div>
          <div className="radio__scale">
            <span>{FM_MIN}</span>
            <span>{((FM_MIN + FM_MAX) / 2).toFixed(1)}</span>
            <span>{FM_MAX}</span>
          </div>
          <input
            className="radio__range"
            type="range"
            min={FM_MIN}
            max={FM_MAX}
            step={0.1}
            value={freq}
            disabled={!ligado || travado}
            onChange={(e) => setFreq(Number(e.target.value))}
            aria-label="Frequência em MHz"
          />
        </div>
        <div className="radio__lado">
          {!ligado ? (
            <button className="btn btn--ghost" type="button" onClick={ligar}>Ligar receptor</button>
          ) : (
            <button className="btn btn--ghost" type="button" onClick={desligar} disabled={travado}>Desligar</button>
          )}
          <p className="radio__estado" data-on={travado}>
            {travado ? "PORTADORA LIMPA" : ligado ? `estática ${forca}%` : "em repouso"}
          </p>
        </div>
      </div>

      {travado ? (
        <div className="transmissao">
          <span className="transmissao__tag">IDENTIFICADOR RECUPERADO</span>
          <p className="ens__cred">server-projeto-ram</p>
          <p className="transmissao__fim">anote. a chave não está nesta faixa.</p>
        </div>
      ) : null}
    </Moldura>
  );
}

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

const aplicar = (cam, celulas, inicial) =>
  cam.reduce((b, i) => OPS[celulas[i]].f(b), inicial);

function gerarMalha(n, inicial, bloqueado = -1) {
  const todos = caminhos(n);
  const validos = todos.filter((c) => !c.includes(bloqueado));
  for (let t = 0; t < 500; t += 1) {
    const celulas = Array.from({ length: n * n }, (_, i) =>
      i === 0 ? 0 : Math.floor(Math.random() * 4)
    );
    const alvoBit = Math.random() < 0.5 ? 1 : 0;
    const bons = validos.filter((c) => aplicar(c, celulas, inicial) === alvoBit);
    if (bons.length === 1) return { celulas, alvoBit, solucao: bons[0], n };
  }
  return null;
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
    <Moldura fase={fase} dica="Não precisa programar. Ache o único caminho até a saída que produza o bit exigido — cada célula transforma o sinal.">
      <Malha n={4} inicial={1} bloqueado={-1} onWin={onWin} />
    </Moldura>
  );
}

export function RoteadorII({ fase, onWin }) {
  const [inicial, setInicial] = useState(1);
  return (
    <Moldura fase={fase} dica="Cinco por cinco, uma célula morta e a entrada é sua escolha. Só um caminho fecha a conta.">
      <div className="ens__linha">
        <span>entrada</span>
        <button className="btn btn--mini" type="button" data-on={inicial === 0} onClick={() => setInicial(0)}>0</button>
        <button className="btn btn--mini" type="button" data-on={inicial === 1} onClick={() => setInicial(1)}>1</button>
      </div>
      <Malha n={5} inicial={inicial} bloqueado={7} onWin={onWin} />
    </Moldura>
  );
}

/* ═════════════════════ 03 · REPETIÇÃO (sequência) ═════════════════════ */

const RODADAS = [
  { tamanho: 4, janela: 11000 },
  { tamanho: 5, janela: 9500 },
  { tamanho: 6, janela: 8000 },
  { tamanho: 7, janela: 7000 },
];

export function Repeticao({ fase, onWin }) {
  const guardado = (() => {
    try {
      const d = JSON.parse(localStorage.getItem("ram.ensaio3.v1") || "null");
      if (!d || !Array.isArray(d.seq) || d.seq.length === 0) return null;
      const r = Math.min(RODADAS.length - 1, Math.max(0, Number(d.rodada) || 0));
      return { rodada: r, seq: d.seq.filter((n) => n >= 0 && n < 25) };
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

  const sortear = (n) => {
    const s = [];
    let ant = -1;
    while (s.length < n) {
      const c = Math.floor(Math.random() * 25);
      if (c === ant) continue;
      s.push(c); ant = c;
    }
    return s;
  };

  const iniciar = (i, fixa) => {
    const cfg = RODADAS[i];
    const nova = fixa && fixa.length === cfg.tamanho ? fixa : sortear(cfg.tamanho);
    try {
      localStorage.setItem("ram.ensaio3.v1", JSON.stringify({ rodada: i, seq: nova }));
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
    <Moldura fase={fase} dica="O nó repete um padrão e não espera. Quatro rodadas, cada uma mais longa e com menos tempo.">
      <div className="sat sat--amplo">
        <div className="sat__grid">
          {Array.from({ length: 25 }, (_, i) => (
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
  const mascarRef = useRef(null);
  const ruidoRef = useRef(null);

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
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(W, H);
    for (let i = 0, p = 0; i < W * H; i += 1, p += 4) {
      const m = mask[p] / 255;
      const bruto = Math.min(255, ruido[i] + m * 235);
      const v = Math.max(0, Math.min(255, (bruto - limiar) * ganho));
      img.data[p] = v * 0.95;
      img.data[p + 1] = v * 0.84;
      img.data[p + 2] = v * 0.55;
      img.data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [limiar, ganho]);

  const winRef = useRef(onWin);
  winRef.current = onWin;

  useEffect(() => {
    const dentro = limiar >= 222 && limiar <= 242 && ganho >= 4.5 && ganho <= 14;
    if (!dentro) return undefined;
    const id = setTimeout(() => { setLido(true); winRef.current(); }, 1400);
    return () => clearTimeout(id);
  }, [limiar, ganho]);

  return (
    <Moldura fase={fase} dica="O chiado ocupa a faixa inteira. Suba o limiar até cortar o ruído e o ganho até a letra subir do preto — no começo a tela é só neve.">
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
        </div>
      </div>
      {lido ? ok("frase estabilizada — registrada no índice") : null}
    </Moldura>
  );
}

/* ═════════════════════ 05 · SONAR (busca espacial) ═════════════════════ */

const N5 = 8;
function gerarSonar() {
  const inicio = 0;
  let saida = 0;
  while (saida === inicio || saida === inicio + 1 || saida === inicio + N5) {
    saida = Math.floor(Math.random() * N5 * N5);
  }
  const paredes = new Set();
  while (paredes.size < 13) {
    const c = Math.floor(Math.random() * N5 * N5);
    if (c !== inicio && c !== saida) paredes.add(c);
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
  const MARCA = 34;

  const distancia = (a, b) => {
    const dr = Math.abs(Math.floor(a / N5) - Math.floor(b / N5));
    const dc = Math.abs((a % N5) - (b % N5));
    return dr + dc;
  };

  const mover = (i) => {
    if (fim || usados >= MARCA) return;
    if (i !== pos - 1 && i !== pos + 1 && i !== pos - N5 && i !== pos + N5) return;
    setUsados((u) => u + 1);
    if (mapa.paredes.has(i)) {
      setEcos((e) => ({ ...e, [i]: "parede" }));
      setAviso("parede — o eco volta colado");
      glitch(0.35);
      return;
    }
    setAviso("");
    setPos(i);
    const d = distancia(i, mapa.saida);
    const leitura = d === 0 ? "saída" : d <= 2 ? "perto" : d <= 4 ? "morno" : "longe";
    setEcos((e) => ({ ...e, [i]: leitura }));
    if (i === mapa.saida) { setFim(true); onWin(); }
  };

  return (
    <Moldura fase={fase} dica={`Só o eco fala. ${MARCA} sondagens para mapear oito por oito e achar a saída — a parede também gasta sonda.`}>
      <div className="ens__linha">
        <span>sondas <b data-erro={usados > MARCA - 8 ? "1" : "0"}>{MARCA - usados}</b></span>
        <span>posição <b>{String.fromCharCode(65 + (pos % N5))}{(Math.floor(pos / N5) + 1)}</b></span>
      </div>
      <div className="malha malha--8">
        {Array.from({ length: N5 * N5 }, (_, i) => (
          <button key={i} type="button" className="malha__c sonar__c"
            data-on={i === pos} data-eco={ecos[i] || ""}
            onClick={() => mover(i)} aria-label={`célula ${i + 1}`}>
            {i === pos ? "◉" : ecos[i] === "saída" ? "★" : ecos[i] === "parede" ? "×" : ""}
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
              {t.exatos} exato · {t.deslocados} deslocado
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
  { nome: "eixo A", vel: 0.9 },
  { nome: "eixo B", vel: 1.3 },
  { nome: "eixo C", vel: 0.6 },
  { nome: "eixo D", vel: 1.7 },
];

export function Sincronia({ fase, onWin }) {
  const [angulos, setAngulos] = useState([120, 200, 300, 60]);
  const [ajuste, setAjuste] = useState([0, 0, 0, 0]);
  const [trava, setTrava] = useState(0);
  const [fim, setFim] = useState(false);

  const angRef = useRef(angulos);
  const ajusteRef = useRef(ajuste);
  const winRef = useRef(onWin);
  const fimRef = useRef(false);
  ajusteRef.current = ajuste;
  winRef.current = onWin;

  useEffect(() => {
    if (fim) return undefined;
    let raf = 0;
    let ultimo = performance.now();
    const travado = [false, false, false, false];
    let contados = 0;
    const tolerancia = 9;

    const passo = (agora) => {
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;

      // Cada eixo TRAVA quando passa pela marca e para de girar. Sem isso os
      // quatro nunca coincidem ao mesmo tempo e a fase é impossível.
      const proximos = angRef.current.map((v, k) => {
        if (travado[k]) return v;
        const prox = (v + CANAIS[k].vel * 60 * dt) % 360;
        const d = (((prox + ajusteRef.current[k]) % 360) + 360) % 360;
        if (d < tolerancia || d > 360 - tolerancia) {
          travado[k] = true;
          contados += 1;
          setTrava(contados);
          return prox;
        }
        return prox;
      });

      angRef.current = proximos;
      setAngulos(proximos);

      if (contados >= 4 && !fimRef.current) {
        fimRef.current = true;
        setFim(true);
        winRef.current();
        return;
      }
      raf = requestAnimationFrame(passo);
    };

    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [fim]);

  return (
    <Moldura fase={fase} dica="Quatro eixos giram em velocidades diferentes. Traga todos para a marca ao mesmo tempo e segure — o ajuste é seu, a deriva é deles.">
      <div className="sinc">
        {CANAIS.map((c, i) => {
          const ang = ((angulos[i] + ajuste[i]) % 360 + 360) % 360;
          const perto = ang < 7 || ang > 353;
          return (
            <div key={c.nome} className="sinc__eixo">
              <div className="sinc__mostrador" data-perto={perto}>
                <i style={{ transform: `rotate(${ang}deg)` }} />
                <b />
              </div>
              <span className="label">{c.nome}</span>
              <input
                type="range" min="-180" max="180" step="1" value={ajuste[i]}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setAjuste((a) => a.map((x, k) => (k === i ? v : x)));
                }}
                aria-label={`ajuste do ${c.nome}`}
              />
            </div>
          );
        })}
      </div>
      <div className="ens__linha">
        <span>trava <b>{trava}/4</b></span>
        <span>{trava >= 4 ? "todos travados" : "girando — pare cada eixo na marca"}</span>
      </div>
      {fim ? ok("quatro eixos em fase — acesso antecipado concedido") : null}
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
