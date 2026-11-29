import { useCallback, useEffect, useState } from "react";
import gsap from "gsap";
import Radio from "./mini/Radio.jsx";
import Satelite from "./mini/Satelite.jsx";
import Espectrografo from "./mini/Espectrografo.jsx";
import { lerAntena } from "../lib/antena.js";

/**
 * ANTENA — rack de instrumentos do abrigo.
 *
 * É a camada "física" do ARG: em vez de o jogador pedir uma dica a um botão,
 * ele opera um aparelho. O receptor dá a portadora, o uplink abre o
 * analisador, e o analisador transforma áudio em imagem.
 *
 * A progressão é diegética: cada instrumento é a chave do seguinte.
 */

const ABAS = [
  { id: "receptor", rotulo: "Receptor", tecla: "REC-04" },
  { id: "uplink", rotulo: "Uplink", tecla: "UPL-02" },
  { id: "espectro", rotulo: "Espectrógrafo", tecla: "ANL-11" },
];

export default function Antena() {
  const [antena, setAntena] = useState(() => lerAntena());
  const [aba, setAba] = useState("receptor");

  const atualizar = useCallback(() => setAntena(lerAntena()), []);

  useEffect(() => {
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alvo = document.querySelectorAll(".antena .inst, .antena .antena__head > *");
    if (reduz || !alvo.length) return undefined;
    const tw = gsap.fromTo(
      alvo,
      { y: 12, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.45,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "all",
        overwrite: true,
      }
    );
    return () => tw.kill();
  }, [aba]);

  const travas = {
    receptor: false,
    uplink: !antena.radio,
    espectro: !antena.satelite,
  };

  const trocar = (id) => {
    if (travas[id]) return;
    setAba(id);
  };

  return (
    <div className="antena">
      <header className="antena__head">
        <div className="sec__crumb">
          <span className="label">abrigo</span>
          <span className="sec__slash">/</span>
          <span className="label">rack 03</span>
        </div>
        <h2 className="sec__title">Antena</h2>
        <p className="sec__intro">
          O abrigo não tem janela, mas tem antena. Eris não atravessa a parede: ela
          entra pelo cabo. Três aparelhos, cada um abrindo o próximo.
        </p>
      </header>

      <nav className="antena__tabs" aria-label="Instrumentos">
        {ABAS.map((a) => (
          <button
            key={a.id}
            type="button"
            className="antena__tab"
            data-locked={travas[a.id] ? "1" : "0"}
            aria-current={aba === a.id ? "true" : undefined}
            aria-disabled={travas[a.id] ? "true" : undefined}
            onClick={() => trocar(a.id)}
          >
            <span className="mono">{a.tecla}</span>
            <b>{a.rotulo}</b>
            <i aria-hidden="true">
              {travas[a.id] ? "lacrado" : aba === a.id ? "em uso" : "pronto"}
            </i>
          </button>
        ))}
      </nav>

      {aba === "receptor" ? <Radio aoConcluir={atualizar} /> : null}
      {aba === "uplink" ? <Satelite aoConcluir={atualizar} /> : null}
      {aba === "espectro" ? <Espectrografo /> : null}

      <footer className="antena__foot">
        <span className="label">estado do rack</span>
        <span className="mono">
          receptor {antena.radio ? "online" : "—"} · uplink {antena.satelite ? "concedido" : "—"}
        </span>
      </footer>
    </div>
  );
}
