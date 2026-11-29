import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Dossier from "./Dossier.jsx";
import Countdown from "./Countdown.jsx";
import useNow from "../hooks/useNow.js";
import { BOOT } from "../content/ram.js";
import { clockBRT, isOpen, progress, remainingMs } from "../lib/time.js";

const HANDOFF_MS = 2800;

export default function BootScreen({ onUnlocked, onCadeia }) {
  const t = useNow(500);
  const open = isOpen(t);
  const [shown, setShown] = useState(0);
  const mountedAt = useRef(t);
  const logRef = useRef(null);

  // Revela o log linha por linha, com o atraso declarado em BOOT.logs.
  useEffect(() => {
    if (shown >= BOOT.logs.length) return undefined;
    const prev = shown === 0 ? 0 : BOOT.logs[shown - 1].at;
    const wait = Math.max(110, BOOT.logs[shown].at - prev);
    const id = setTimeout(() => setShown((n) => n + 1), wait);
    return () => clearTimeout(id);
  }, [shown]);

  // Quando a janela abre, conclui a reconstrução e entrega o terminal.
  useEffect(() => {
    if (!open) return undefined;
    const id = setTimeout(onUnlocked, HANDOFF_MS);
    return () => clearTimeout(id);
  }, [open, onUnlocked]);

  const pct = open ? 100 : progress(t);
  const remaining = remainingMs(t);
  const readout = pct.toFixed(3).split(".");

  // Console rola para a última linha, como um terminal de verdade.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown, open]);

  // Rajada final: o índice estoura em branco e o glitch atravessa o fundo.
  useEffect(() => {
    if (!open) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    window.dispatchEvent(new CustomEvent("ram:glitch", { detail: { intensidade: 1.4 } }));
    const tl = gsap.timeline();
    tl.to(".pct", {
      scale: 1.07,
      transformOrigin: "left center",
      duration: 0.24,
      ease: "power2.out",
    })
      .to(".pct", { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.45)" })
      .fromTo(
        ".terminal",
        { filter: "brightness(1)" },
        { filter: "brightness(1.45)", duration: 0.1, yoyo: true, repeat: 3 },
        0
      );
    return () => tl.kill();
  }, [open]);

  return (
    <div className="view view--boot">
      <Dossier />

      <section className="col col--main">
        <div className="terminal">
          <div className="terminal__head">
            <span>{BOOT.eyebrow}</span>
            <span className={open ? "chip chip--open" : "chip chip--wait"}>
              <span className="dot" aria-hidden="true" />
              {open ? "Concluído" : "Em curso"}
            </span>
          </div>

          <div className="terminal__body">
            <div>
              <div
                className="pct mono"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pct * 10) / 10}
                aria-label="Reconstrução do índice"
              >
                <span className="pct__int">{readout[0]}</span>
                <span className="pct__dec">.{readout[1]}</span>
                <span className="pct__unit">%</span>
              </div>
            </div>

            <div className="meter" aria-hidden="true">
              <div className="meter__fill" style={{ width: `${pct}%` }} />
              <div className="meter__ticks" />
            </div>

            <div className="stats">
              <div className="stats__cell">
                <span className="label">Setores</span>
                <span className="stats__val mono">03 / 06</span>
              </div>
              <div className="stats__cell">
                <span className="label">Integridade</span>
                <span className="stats__val mono">61.4%</span>
              </div>
              <div className="stats__cell">
                <span className="label">Falhas</span>
                <span className="stats__val mono" style={{ color: "var(--oxide)" }}>
                  03
                </span>
              </div>
            </div>

            <div className="window window--pinned">
              <div className="window__head">
                <span className="label">Liberação do terminal</span>
              </div>
              {open ? (
                <div className="window__note" style={{ color: "var(--amber)" }}>
                  JANELA ABERTA — ENTREGANDO TERMINAL DE AUTENTICAÇÃO
                </div>
              ) : (
                <Countdown
                  ms={remaining}
                  label="Tempo até a liberação do terminal"
                />
              )}
              <span className="window__note">
                {open
                  ? "29 NOV 2026 · 17:00 BRT (UTC−3)"
                  : "29 NOV 2026 · 17:00 BRT (UTC−3)"}
              </span>
            </div>
          </div>

          <div className="terminal__foot">
            <button type="button" className="terminal__link" onClick={onCadeia}>
              acesso antecipado ›
            </button>
            <span>RAM-01</span>
          </div>
        </div>
      </section>

      <section className="logbar" aria-label="Registro de inicialização">
        <div className="logbar__main">
          <div className="logbar__head">
            <span className="label">Registro de inicialização</span>
            <span className="label">
              {open ? "janela autorizada" : "aguardando"}
            </span>
          </div>

          <div className="log" ref={logRef}>
          {BOOT.logs.slice(0, shown).map((line, i) => {
            const isLast = i === BOOT.logs.length - 1;
            const value = isLast && open ? "AUTORIZADA" : line.value;
            const tone = isLast && open ? "t-ok" : `t-${line.tone}`;
            return (
              <div className="log__row" key={line.label}>
                <span className="log__time mono">
                  {clockBRT(mountedAt.current + line.at)}
                </span>
                <span className="log__label">{line.label}</span>
                <span className={`log__val ${tone}`}>{value}</span>
              </div>
            );
          })}

          {open &&
            BOOT.finalizing.map((text, i) => (
              <div
                className="log__row"
                key={text}
                style={{ animationDelay: `${i * 240}ms` }}
              >
                <span className="log__time mono">
                  {clockBRT(
                    mountedAt.current +
                      BOOT.logs[BOOT.logs.length - 1].at +
                      (i + 1) * 240
                  )}
                </span>
                <span className="log__label">{text}</span>
                <span className="log__val t-ok">OK</span>
              </div>
            ))}
        </div>

        </div>

        <aside className="logbar__side">
          <p className="log__note">{BOOT.note}</p>
          <div className="logbar__meta">
            <span className="label">Índice</span>
            <span className="mono">3 / 6 setores</span>
          </div>
          <div className="logbar__meta">
            <span className="label">Última varredura</span>
            <span className="mono">{clockBRT(mountedAt.current)}</span>
          </div>
        </aside>
      </section>
    </div>
  );
}
