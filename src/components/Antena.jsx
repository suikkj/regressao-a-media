import { useEffect, useState } from "react";
import gsap from "gsap";
import { SintoniaProva } from "./mini/SintoniaProva.jsx";
import MorseAudio from "./mini/MorseAudio.jsx";

/**
 * ANTENA — agora um único sinal.
 *
 * A calibragem abre o “Sinal Intermitente”. Não há abas, portadora, uplink
 * nem espectrógrafo: o rack inteiro foi reduzido ao que o RAM-016 precisa.
 */

const CHAVE = "ram.antena.sinal.v1";
const FRASE =
  "Vi estas mia martelo kaj mia glavo; per vi mi frakasos naciojn kaj detruos multajn regnojn.";

function lerAberto() {
  try {
    return localStorage.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

export default function Antena() {
  const [aberto, setAberto] = useState(lerAberto);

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
  }, [aberto]);

  function liberar() {
    setAberto(true);
    try {
      localStorage.setItem(CHAVE, "1");
    } catch {
      /* modo privado */
    }
  }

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
          O rack não recebe mais nada. Um único sinal intermitente continua
          repetindo a mesma frase — e não vai parar.
        </p>
      </header>

      <div className="artifact artifact--sinal">
        <div className="artifact__bar">
          <span className="label">Sinal Intermitente</span>
          <span className="artifact__hint">
            {aberto ? "receptor aberto" : "calibragem pendente"}
          </span>
        </div>

        {aberto ? (
          <>
            <MorseAudio
              a={{
                label: "Sinal Intermitente",
                meta: "captura bruta",
                phrase: FRASE,
                inverter: true,
              }}
            />
            <p className="inst__nota">Nada mais foi recebido.</p>
          </>
        ) : (
          <SintoniaProva
            fase={{
              cod: "ANT-03",
              func: "RECEPTOR",
              nome: "Sinal Intermitente",
            }}
            onWin={liberar}
          />
        )}
      </div>
    </div>
  );
}
