import { useEffect, useRef, useState } from "react";

/**
 * SINTONIA 6×6 — a mecânica nova do rack.
 *
 * A estação mostra oito pulsos numa grade de seis por seis. O jogador ouve e
 * repete a ordem. São no máximo oito repetições: se errar a oitava, a
 * sequência é sorteada de novo e a contagem recomeça. O objetivo é fechar os
 * oito pulsos de uma vez.
 */

const LADO = 6;
const TOTAL = LADO * LADO;
const PULSOS = 8;
const REPETICOES = 8;
const FREQ_BASE = 196;

const COLUNAS = "ABCDEF";
const LINHAS = [1, 2, 3, 4, 5, 6];

function sortear() {
  const livres = Array.from({ length: TOTAL }, (_, i) => i);
  for (let i = livres.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [livres[i], livres[j]] = [livres[j], livres[i]];
  }
  return livres.slice(0, PULSOS);
}

function etiqueta(indice) {
  return `${LINHAS[Math.floor(indice / LADO)]}${COLUNAS[indice % LADO]}`;
}

function frequencia(indice) {
  return FREQ_BASE * 2 ** ((indice % 12) / 12);
}

function Moldura({ fase, children }) {
  return (
    <div className="inst ens">
      <header className="inst__head">
        <span className="inst__id">
          {fase.cod} / {fase.func}
        </span>
        <h3 className="inst__title">{fase.nome}</h3>
        <p className="inst__desc">
          A grade tem seis por seis. Oito pulsos, no máximo oito repetições:
          ouça a ordem, repita e não deixe a portadora cair.
        </p>
      </header>
      {children}
    </div>
  );
}

export function SintoniaProva({ fase, onWin }) {
  const [alvo, setAlvo] = useState(sortear);
  const [passo, setPasso] = useState(0);
  const [repeticao, setRepeticao] = useState(1);
  const [mostrando, setMostrando] = useState(false);
  const [brilho, setBrilho] = useState(null);
  const [erro, setErro] = useState("");
  const [feito, setFeito] = useState(false);
  const ctxRef = useRef(null);
  const timersRef = useRef([]);
  const onWinRef = useRef(onWin);
  const avisou = useRef(false);

  onWinRef.current = onWin;

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      const ctx = ctxRef.current;
      ctxRef.current = null;
      if (ctx) {
        try {
          ctx.close().catch(() => {});
        } catch {
          /* já fechado */
        }
      }
    },
    []
  );

  function limparTimers() {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }

  function tocar(indice) {
    if (typeof window === "undefined") return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      if (!ctxRef.current) ctxRef.current = new Ctx();
      const ctx = ctxRef.current;
      ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = frequencia(indice);
      const t = ctx.currentTime;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    } catch {
      /* áudio indisponível: a luz ainda mostra a ordem */
    }
  }

  function mostrar() {
    if (mostrando || feito) return;
    if (repeticao > REPETICOES) {
      setRepeticao(1);
      setAlvo(sortear());
    }
    limparTimers();
    setErro("");
    setPasso(0);
    setMostrando(true);
    const lista = alvo;
    lista.forEach((indice, i) => {
      const t = setTimeout(() => {
        setBrilho(indice);
        tocar(indice);
        const apagar = setTimeout(() => setBrilho(null), 280);
        timersRef.current.push(apagar);
      }, 380 + i * 520);
      timersRef.current.push(t);
    });
    const fim = setTimeout(() => {
      setBrilho(null);
      setMostrando(false);
    }, 380 + lista.length * 520);
    timersRef.current.push(fim);
  }

  function repetir() {
    if (mostrando || feito) return;
    if (repeticao >= REPETICOES) {
      setAlvo(sortear());
      setRepeticao(1);
      setPasso(0);
      setErro("limite de repetições — a estação sorteou uma nova sequência.");
      return;
    }
    setRepeticao((n) => n + 1);
    mostrar();
  }

  function clicar(indice) {
    if (mostrando || feito) return;
    tocar(indice);
    if (indice !== alvo[passo]) {
      setPasso(0);
      const proxima = repeticao + 1;
      if (proxima > REPETICOES) {
        setAlvo(sortear());
        setRepeticao(1);
        setErro("limite de repetições — a estação sorteou uma nova sequência.");
      } else {
        setRepeticao(proxima);
        setErro("pulso fora de ordem. ouça de novo antes de repetir.");
      }
      return;
    }
    const proximo = passo + 1;
    setPasso(proximo);
    setErro("");
    if (proximo === alvo.length) {
      setFeito(true);
      setMostrando(false);
      if (!avisou.current) {
        avisou.current = true;
        onWinRef.current?.({ usuario: "server-projeto-ram" });
      }
    }
  }

  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === "undefined") return undefined;
    window.__ramSintonia6 = {
      alvo: () => alvo,
      passo: () => passo,
      clicar: (i) => clicar(i),
    };
    return () => {
      delete window.__ramSintonia6;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvo, passo, mostrando, feito]);

  return (
    <Moldura fase={fase}>
      <div className="sintonia6">
        <div className="sintonia6__topo">
          <span className="label">portadora 6×6</span>
          <span className="mono">
            repetição {repeticao}/{REPETICOES} · pulso {passo}/{alvo.length}
          </span>
        </div>

        <div className="sintonia6__grade" role="group" aria-label="grade de sintonia 6 por 6">
          {Array.from({ length: TOTAL }, (_, indice) => {
            const ativo = brilho === indice;
            const escolhido = alvo.slice(0, passo).includes(indice);
            return (
              <button
                key={indice}
                type="button"
                className="sintonia6__celula"
                data-brilho={ativo ? "1" : "0"}
                data-escolhido={escolhido ? "1" : "0"}
                disabled={mostrando || feito}
                onClick={() => clicar(indice)}
                aria-label={`pulso ${etiqueta(indice)}`}
              >
                <b>{etiqueta(indice)}</b>
                <i>{Math.round(frequencia(indice))} Hz</i>
              </button>
            );
          })}
        </div>

        <div className="sintonia6__acoes">
          <button className="btn btn--ghost btn--mini" type="button" onClick={mostrar} disabled={mostrando || feito}>
            {passo ? "reouvir" : "ouvir sequência"}
          </button>
          <button className="btn btn--ghost btn--mini" type="button" onClick={repetir} disabled={mostrando || feito}>
            repetir
          </button>
          {feito ? <span className="ens__ok">sintonia travada</span> : null}
        </div>

        {erro ? <p className="inst__erro">{erro}</p> : null}
        {!feito ? (
          <p className="inst__nota">
            oito pulsos; a ordem importa. cada erro consome uma repetição.
          </p>
        ) : null}
      </div>
    </Moldura>
  );
}

export default SintoniaProva;
