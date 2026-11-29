import { useEffect, useState } from "react";
import Dossier from "./Dossier.jsx";
import useNow from "../hooks/useNow.js";
import { LOGIN } from "../content/ram.js";
import { now } from "../lib/time.js";
import { completa, lerCadeia, TOTAL } from "../lib/cadeia.js";
import {
  cryptoAvailable,
  keyPreview,
  verifyCredentials,
} from "../lib/auth.js";

const MAX_ATTEMPTS = 5;
const LOCK_MS = 30_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function LockNote({ until, onExpire }) {
  const t = useNow(500);
  const left = Math.ceil(Math.max(0, until - t) / 1000);

  useEffect(() => {
    if (until > 0 && left <= 0) onExpire();
  }, [until, left, onExpire]);

  if (until <= 0 || left <= 0) return null;

  return (
    <p className="msg msg--deny" role="alert">
      {LOGIN.errors.locked} {left}s
    </p>
  );
}

export default function LoginScreen({ onAuthenticated, onCadeia, onForcado }) {
  const [id, setId] = useState("");
  const [key, setKey] = useState("");
  const [reveal, setReveal] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | checking | granted
  const [error, setError] = useState("");
  const [tries, setTries] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [digest, setDigest] = useState("");
  // Identificador e progresso do acesso forçado (fase 01 e ensaios).
  const [cadeia] = useState(() => lerCadeia());
  const recuperado = cadeia.usuario || "";
  const feitos = cadeia.feitos.length;
  const forcadoCompleto = completa(cadeia);

  const busy = phase === "checking" || phase === "granted";
  const locked = now() < lockUntil;

  // Readout do digest local: só o prefixo, e só para dar textura ao terminal.
  useEffect(() => {
    if (!key) {
      setDigest("");
      return undefined;
    }
    let alive = true;
    keyPreview(key)
      .then((value) => {
        if (alive) setDigest(value);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key]);

  async function submit(event) {
    event.preventDefault();
    if (busy || locked) return;

    if (!cryptoAvailable()) {
      setError(LOGIN.errors.crypt);
      return;
    }

    setError("");
    setPhase("checking");

    try {
      const [result] = await Promise.all([
        verifyCredentials(id, key),
        sleep(760),
      ]);

      if (result.idOk && result.keyOk) {
        setPhase("granted");
        await sleep(1300);
        onAuthenticated();
        return;
      }

      setPhase("idle");
      setKey("");
      setError(result.idOk ? LOGIN.errors.key : LOGIN.errors.id);

      const next = tries + 1;
      if (next >= MAX_ATTEMPTS) {
        setTries(0);
        setLockUntil(now() + LOCK_MS);
      } else {
        setTries(next);
      }
    } catch {
      setPhase("idle");
      setError(LOGIN.errors.crypt);
    }
  }

  const disabled = busy || locked;

  return (
    <div className="view">
      <Dossier>
        <div className="winline">
          <span className="label">Janela de acesso</span>
          <span className="chip chip--open">
            <span className="dot" aria-hidden="true" />
            Aberta
          </span>
          <span className="winline__note">29 NOV 2026 · 17:00 BRT</span>
        </div>
      </Dossier>

      <section className="col col--main">
        <div className="terminal">
          <div className="terminal__head">
            <span>{LOGIN.eyebrow}</span>
            <span className="chip">terminal 01</span>
          </div>

          <div className="terminal__body">
            <form className="form" onSubmit={submit} noValidate>
              <p className="form__hint">{LOGIN.hint}</p>

              {recuperado ? (
                <button
                  type="button"
                  className="form__recuperado"
                  onClick={() => setId(recuperado)}
                >
                  identificador recuperado na cadeia: <b>{recuperado}</b> · usar
                </button>
              ) : null}

              <div className="field">
                <div className="field__label">
                  <label htmlFor="ram-id">{LOGIN.idLabel}</label>
                </div>
                <input
                  id="ram-id"
                  name="ram-id"
                  value={id}
                  onChange={(event) => setId(event.target.value)}
                  placeholder={LOGIN.idPlaceholder}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  /* eslint-disable-next-line jsx-a11y/no-autofocus */
                  autoFocus
                  disabled={busy}
                />
              </div>

              <div className="field field--key">
                <div className="field__label">
                  <label htmlFor="ram-key">{LOGIN.keyLabel}</label>
                  <button
                    type="button"
                    className="reveal"
                    onClick={() => setReveal((value) => !value)}
                    aria-pressed={reveal}
                    tabIndex={busy ? -1 : 0}
                  >
                    {reveal ? "ocultar" : "revelar"}
                  </button>
                </div>
                <input
                  id="ram-key"
                  name="ram-key"
                  type={reveal ? "text" : "password"}
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  placeholder={LOGIN.keyPlaceholder}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  disabled={busy}
                />
              </div>

              <div className="digest" aria-hidden="true">
                <span>{LOGIN.digestLabel}</span>
                <span className="digest__val mono">{digest || "—"}</span>
              </div>

              <div aria-live="polite">
                {error && <p className="msg msg--deny">{error}</p>}
                {phase === "granted" && (
                  <p className="msg msg--grant">{LOGIN.granted}</p>
                )}
                {error && tries > 0 && (
                  <p className="msg" style={{ borderLeftColor: "transparent" }}>
                    {LOGIN.errors.attempts}
                  </p>
                )}
              </div>

              <LockNote until={lockUntil} onExpire={() => setLockUntil(0)} />

              <button
                type="submit"
                className={phase === "granted" ? "btn btn--granted" : "btn"}
                disabled={disabled}
              >
                <span>
                  {phase === "granted"
                    ? LOGIN.granted
                    : busy
                      ? LOGIN.submitting
                      : LOGIN.submit}
                </span>
                <span className="btn__arrow" aria-hidden="true">
                  {phase === "granted" ? "✓" : "→"}
                </span>
              </button>

              {forcadoCompleto ? (
                <button
                  type="button"
                  className="form__forcado form__forcado--ok"
                  onClick={onForcado}
                >
                  {LOGIN.forcadoOk} <b>{LOGIN.forcadoEntrar}</b> ›
                </button>
              ) : (
                <button type="button" className="form__forcado" onClick={onCadeia}>
                  {LOGIN.forcadoLink} <b>{LOGIN.forcadoNome}</b>
                  {feitos > 0 ? (
                    <span className="mono"> · {feitos}/{TOTAL}</span>
                  ) : null}{" "}
                  ›
                </button>
              )}

              <div className="form__foot">
                <span>{LOGIN.sessionNote}</span>
                <span className="mono">{tries} / {MAX_ATTEMPTS}</span>
              </div>
            </form>
          </div>

          <div className="terminal__foot">
            <span>TLS 1.3</span>
            <span>UTC−3</span>
          </div>
        </div>
      </section>
    </div>
  );
}
