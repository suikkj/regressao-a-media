import { useCallback, useEffect, useRef, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · SEQUÊNCIA DE LUZES
 *
 * Quatro lâmpadas acendem em uma ordem sorteada; o jogador repete. A cada
 * rodada a sequência ganha uma luz. Errar mostra de novo a mesma rodada, sem
 * perder o que já foi feito. Cada lâmpada tem cor, símbolo e tecla (1 a 4),
 * então a prova não depende de enxergar cor nem de ouvir som.
 */

const LUZES = [
  { nome: "âmbar", simbolo: "●" },
  { nome: "vermelha", simbolo: "▲" },
  { nome: "verde", simbolo: "■" },
  { nome: "azul", simbolo: "◆" },
];
const INICIO = 2;
const FIM = 6;
const RODADAS = FIM - INICIO + 1;
const ACESA = 480;
const PAUSA = 220;

const DICA =
  "As luzes acendem em uma ordem. Espere terminar e repita clicando nelas, ou use " +
  "as teclas 1 a 4. A cada acerto entra mais uma luz.";

const sortear = () => Array.from({ length: FIM }, () => Math.floor(Math.random() * LUZES.length));

export default function SequenciaLuzes({ fase, onWin }) {
  const [ordem] = useState(sortear);
  const [tamanho, setTamanho] = useState(INICIO);
  const [estado, setEstado] = useState("parado"); // parado | mostrando | vez | erro | fim
  const [acesa, setAcesa] = useState(null);
  const [feitos, setFeitos] = useState(0);
  const timers = useRef([]);
  const venceu = useVitoria(onWin);

  const limpar = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);
  const depois = useCallback((fn, ms) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => limpar, [limpar]);

  const mostrar = useCallback(
    (n) => {
      limpar();
      setTamanho(n);
      setFeitos(0);
      setAcesa(null);
      setEstado("mostrando");
      for (let i = 0; i < n; i += 1) {
        const t0 = 500 + i * (ACESA + PAUSA);
        depois(() => setAcesa(ordem[i]), t0);
        depois(() => setAcesa(null), t0 + ACESA);
      }
      depois(() => setEstado("vez"), 500 + n * (ACESA + PAUSA));
    },
    [depois, limpar, ordem]
  );

  const tocar = useCallback(
    (i) => {
      if (estado !== "vez") return;
      limpar();
      setAcesa(i);
      depois(() => setAcesa(null), 180);
      if (ordem[feitos] !== i) {
        setEstado("erro");
        depois(() => mostrar(tamanho), 1100);
        return;
      }
      if (feitos + 1 < tamanho) {
        setFeitos(feitos + 1);
        return;
      }
      setFeitos(tamanho);
      if (tamanho === FIM) {
        setEstado("fim");
        venceu();
        return;
      }
      setEstado("mostrando");
      depois(() => mostrar(tamanho + 1), 600);
    },
    [depois, estado, feitos, limpar, mostrar, ordem, tamanho, venceu]
  );

  useEffect(() => {
    const aoTeclar = (e) => {
      if (e.repeat || !/^[1-4]$/.test(e.key)) return;
      e.preventDefault();
      tocar(Number(e.key) - 1);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [tocar]);

  const recado = {
    parado: "aperte começar",
    mostrando: "observe",
    vez: "sua vez",
    erro: "ordem errada, olhe de novo",
    fim: "sequência completa",
  }[estado];

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf">
        <div className="vf__luzes" role="group" aria-label="lâmpadas" data-estado={estado}>
          {LUZES.map((l, i) => (
            <button
              key={l.nome}
              type="button"
              className="vf__luz"
              data-cor={i + 1}
              data-acesa={acesa === i ? "1" : "0"}
              aria-disabled={estado !== "vez"}
              aria-label={`luz ${i + 1}, ${l.nome}`}
              onClick={() => tocar(i)}
            >
              <span aria-hidden="true">{l.simbolo}</span>
              <i aria-hidden="true">{i + 1}</i>
            </button>
          ))}
        </div>
      </div>

      <div className="vf__rodape">
        <span>
          rodada <b>{tamanho - INICIO + 1}</b> de <b>{RODADAS}</b>
        </span>
        <span className={estado === "erro" ? "vf__alerta" : undefined} aria-live="polite">
          {recado}
        </span>
        {estado === "vez" ? (
          <span>
            <b>{feitos}</b> de <b>{tamanho}</b>
          </span>
        ) : null}
        {estado === "parado" || estado === "vez" ? (
          <button className="btn btn--ghost btn--mini" type="button" onClick={() => mostrar(tamanho)}>
            {estado === "parado" ? "começar" : "ver de novo"}
          </button>
        ) : null}
      </div>

      {estado === "fim" ? ok("sequência confere") : null}
    </Moldura>
  );
}
