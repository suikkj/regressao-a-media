import { useCallback, useEffect, useRef, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · HANDSHAKE TRIPLO
 *
 * Três rodadas de abertura de conexão: SYN, SYN-ACK e ACK. Em cada rodada o
 * servidor pede um tipo e um nonce; o jogador clica a carta certa dentro da
 * janela, que encolhe (6 s, 5 s, 4 s). Errar ou estourar o tempo reinicia o
 * handshake inteiro — como uma conexão de verdade.
 */

const TIPOS = ["SYN", "SYN-ACK", "ACK"];
const JANELAS = [6, 5, 4];
const CARTAS = ["SYN", "SYN-ACK", "ACK", "RST"];

const DICA =
  "O servidor pede um tipo e um nonce. Clique a carta que combina com os dois " +
  "dentro da janela. A ordem é SYN → SYN-ACK → ACK; um erro reinicia tudo.";

function nonce() {
  return Math.floor(Math.random() * 256)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
}

function gerarCartas() {
  const usados = new Set();
  const cartas = CARTAS.map((tipo) => {
    let n = nonce();
    while (usados.has(n)) n = nonce();
    usados.add(n);
    return { tipo, nonce: n };
  });
  for (let i = cartas.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}

export default function HandshakeTriplo({ fase, onWin }) {
  const [rodada, setRodada] = useState(0);
  const [cartas, setCartas] = useState(() => gerarCartas());
  const [restante, setRestante] = useState(JANELAS[0]);
  const [erro, setErro] = useState("");
  const [fechado, setFechado] = useState(false);
  const venceu = useVitoria(onWin);
  const alvoRef = useRef(null);

  const alvo = cartas.find((c) => c.tipo === TIPOS[rodada]);
  alvoRef.current = alvo;

  const reiniciar = useCallback((msg = "") => {
    setErro(msg);
    setFechado(false);
    setRodada(0);
    setCartas(gerarCartas());
  }, []);

  useEffect(() => {
    const janela = JANELAS[rodada] * 1000;
    const fim = performance.now() + janela;
    setRestante(JANELAS[rodada]);
    const id = setInterval(() => {
      const left = Math.max(0, (fim - performance.now()) / 1000);
      setRestante(left);
      if (left <= 0) {
        clearInterval(id);
        reiniciar("tempo esgotado — handshake reiniciado");
      }
    }, 100);
    return () => clearInterval(id);
  }, [rodada, cartas, reiniciar]);

  function clicar(carta) {
    const atual = alvoRef.current;
    if (!atual || carta.tipo !== atual.tipo || carta.nonce !== atual.nonce) {
      reiniciar("nonce rejeitado — handshake reiniciado");
      return;
    }
    setErro("");
    if (rodada === TIPOS.length - 1) {
      setFechado(true);
      venceu();
    } else {
      setRodada((r) => r + 1);
      setCartas(gerarCartas());
    }
  }

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--handshake">
        <div className="vf__passos">
          {TIPOS.map((tipo, i) => (
            <span
              key={tipo}
              className="vf__passo"
              data-ok={i < rodada ? "1" : "0"}
              data-atual={i === rodada ? "1" : "0"}
            >
              {tipo}
            </span>
          ))}
        </div>

        <div className="vf__janela">
          <span className="label">janela da rodada {rodada + 1}/3</span>
          <span className="vf__barra">
            <i
              style={{ width: `${Math.max(0, (restante / JANELAS[rodada]) * 100)}%` }}
              data-baixo={restante < 1.6 ? "1" : "0"}
            />
          </span>
          <b className="mono">{restante.toFixed(1)}s</b>
        </div>

        <p className="vf__pedido">
          servidor aguarda <b>{TIPOS[rodada]}</b> · nonce{" "}
          <b className="mono">{alvo?.nonce ?? "??"}</b>
        </p>

        <div className="vf__cartas">
          {cartas.map((c) => (
            <button
              key={`${c.tipo}-${c.nonce}`}
              type="button"
              className="vf__carta"
              data-tipo={c.tipo}
              onClick={() => clicar(c)}
            >
              <b>{c.tipo}</b>
              <i className="mono">{c.nonce}</i>
            </button>
          ))}
        </div>
      </div>

      <div className="vf__rodape">
        <span>
          handshake <b>{rodada}/3</b>
        </span>
        <span className="inst__nota">tipo e nonce precisam bater com o pedido</span>
      </div>

      {erro ? <p className="inst__erro">{erro}</p> : null}
      {rodada === TIPOS.length - 1 && !erro ? (
        <p className="inst__nota">última rodada — ACK fecha a conexão.</p>
      ) : null}
      {fechado ? ok("ACK confirmado — três vias fechadas") : null}
    </Moldura>
  );
}
