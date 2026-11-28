import { useCallback, useEffect, useRef, useState } from "react";
import { marcarAntena } from "../../lib/antena.js";
import { glitch } from "../../lib/anim.js";

/**
 * SATÉLITE — handshake com o nó de uplink.
 *
 * O jogo: uma sequência de pulsos é transmitida no grid; o operador precisa
 * repeti-la dentro da janela de tempo. A cada rodada a sequência cresce e a
 * janela encolhe. Completa as três → o espectrógrafo é liberado.
 */

const LADOS = 4;
const RODADAS = [
  { tamanho: 4, janela: 11000 },
  { tamanho: 5, janela: 9000 },
  { tamanho: 6, janela: 7500 },
];

export default function Satelite({ aoConcluir }) {
  const [estado, setEstado] = useState("pronto"); // pronto | mostrando | aguardando | erro | pronto-final
  const [rodada, setRodada] = useState(0);
  const [seq, setSeq] = useState([]);
  const [entrada, setEntrada] = useState([]);
  const [brilho, setBrilho] = useState(null);
  const [restante, setRestante] = useState(0);
  const timers = useRef([]);
  const entradaRef = useRef([]);

  const limpar = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => () => limpar(), [limpar]);

  const sortear = (n) => {
    const s = [];
    let anterior = -1;
    while (s.length < n) {
      const c = Math.floor(Math.random() * LADOS * LADOS);
      if (c === anterior) continue; // dois flashes no mesmo botão viram um só para quem olha
      s.push(c);
      anterior = c;
    }
    return s;
  };

  const iniciarRodada = (indice) => {
    const cfg = RODADAS[indice];
    const nova = sortear(cfg.tamanho);
    setSeq(nova);
    setEntrada([]);
    entradaRef.current = [];
    setEstado("mostrando");
    setBrlhoNull();

    limpar();
    nova.forEach((celula, i) => {
      timers.current.push(
        setTimeout(() => setBrilho(celula), 500 + i * 560)
      );
      timers.current.push(
        setTimeout(() => setBrilho(null), 500 + i * 560 + 330)
      );
    });
    timers.current.push(
      setTimeout(() => {
        setEstado("aguardando");
        setRestante(cfg.janela);
      }, 500 + nova.length * 560 + 150)
    );
  };

  function setBrlhoNull() {
    setBrilho(null);
  }

  // contagem regressiva da janela
  useEffect(() => {
    if (estado !== "aguardando") return undefined;
    const fim = Date.now() + restante;
    const id = setInterval(() => {
      const sobra = fim - Date.now();
      setRestante(Math.max(0, sobra));
      if (sobra <= 0) {
        clearInterval(id);
        setEstado("erro");
        glitch(0.8);
      }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  const clicar = (i) => {
    if (estado === "erro") {
      iniciarRodada(rodada);
      return;
    }
    if (estado !== "aguardando") return;

    const atual = [...entradaRef.current, i];
    entradaRef.current = atual;
    setEntrada(atual);

    const pos = atual.length - 1;
    if (atual[pos] !== seq[pos]) {
      setEstado("erro");
      glitch(1.1);
      return;
    }

    if (atual.length === seq.length) {
      if (rodada + 1 >= RODADAS.length) {
        setEstado("pronto-final");
        marcarAntena("satelite");
        aoConcluir?.("satelite");
      } else {
        const proxima = rodada + 1;
        setRodada(proxima);
        setTimeout(() => iniciarRodada(proxima), 700);
      }
    }
  };

  const cfg = RODADAS[Math.min(rodada, RODADAS.length - 1)];
  const pctJanela = cfg ? (restante / cfg.janela) * 100 : 0;
  const concluido = estado === "pronto-final";

  return (
    <div className="inst">
      <header className="inst__head">
        <span className="inst__id">UPLINK-02 / órbita baixa</span>
        <h3 className="inst__title">Satélite</h3>
        <p className="inst__desc">
          O nó aceita comandos em sequência, mas não espera. Repita o padrão antes
          que a janela feche.
        </p>
      </header>

      <div className="sat">
        <div className="sat__grid" role="grid" aria-label="Grade de uplink">
          {Array.from({ length: LADOS * LADOS }, (_, i) => (
            <button
              key={i}
              type="button"
              className="sat__cell"
              data-brilho={brilho === i}
              data-marcado={entrada.includes(i) && estado === "aguardando"}
              onClick={() => clicar(i)}
              aria-label={`Célula ${i + 1}`}
            />
          ))}
        </div>

        <div className="sat__painel">
          <div className="sat__linha">
            <span>RODADA</span>
            <b>
              {Math.min(rodada + 1, RODADAS.length)}/{RODADAS.length}
            </b>
          </div>
          <div className="sat__linha">
            <span>PULSOS</span>
            <b>{concluido ? "—" : cfg.tamanho}</b>
          </div>
          <div className="sat__janela" aria-hidden="true">
            <i style={{ width: `${estado === "aguardando" ? pctJanela : 0}%` }} />
          </div>
          <p className="sat__estado" data-estado={estado}>
            {estado === "pronto" && "aguardando conexão"}
            {estado === "mostrando" && "recebendo padrão…"}
            {estado === "aguardando" && "repita agora"}
            {estado === "erro" && "handshake recusado — clique para tentar de novo"}
            {concluido && "UPLINK CONCEDIDO"}
          </p>

          {estado === "pronto" ? (
            <button className="btn btn--ghost" type="button" onClick={() => iniciarRodada(0)}>
              Abrir handshake
            </button>
          ) : null}
          {estado === "erro" ? (
            <button className="btn btn--ghost" type="button" onClick={() => iniciarRodada(rodada)}>
              Reiniciar rodada
            </button>
          ) : null}
        </div>
      </div>

      {concluido ? (
        <div className="transmissao">
          <span className="transmissao__tag">NÓ 02 · ACEITO</span>
          <p>Pacote de instrumentos liberado: analisador de espectro disponível no rack.</p>
          <p className="transmissao__fim">— conexão mantida em 4,1 kbps —</p>
        </div>
      ) : null}
    </div>
  );
}
