import { useState } from "react";
import {
  CHANNELS,
  CLEARED,
  FILES,
  HUB,
  PROJECT,
  SEAL_TEXT,
} from "../content/ram.js";
import {
  cryptoAvailable,
  markOpened,
  readOpened,
  verifySeal,
} from "../lib/auth.js";
import { clockBRT } from "../lib/time.js";

/* ------------------------------------------------------------------ */
/* Formulário de selo                                                  */
/* ------------------------------------------------------------------ */

function SealForm({ cipher, keyDigest, onUnlock }) {
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    if (!cryptoAvailable()) {
      setNote(SEAL_TEXT.crypt);
      return;
    }

    setBusy(true);
    let ok = false;
    try {
      ok = await verifySeal(value, keyDigest);
    } catch {
      ok = false;
    }
    setBusy(false);
    setValue("");

    if (ok) {
      setNote("");
      onUnlock();
    } else {
      setNote(keyDigest ? SEAL_TEXT.denied : SEAL_TEXT.closed);
    }
  }

  return (
    <form className="pkg__body" onSubmit={submit} noValidate>
      <code className="cipher" aria-label="Conteúdo cifrado do pacote">
        {cipher}
      </code>

      <div className="seal">
        <input
          className="seal__input"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={SEAL_TEXT.prompt}
          aria-label={SEAL_TEXT.prompt}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <button type="submit" className="seal__btn" disabled={busy}>
          {busy ? "verificando…" : SEAL_TEXT.submit}
        </button>
      </div>

      {note && (
        <p className="msg msg--deny" role="status">
          {note}
        </p>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Cartões                                                             */
/* ------------------------------------------------------------------ */

function ChannelCard({ channel, isOpen, onUnlock }) {
  return (
    <article className="pkg" data-state={isOpen ? "open" : "sealed"}>
      <header className="pkg__head">
        <div>
          <div className="pkg__id">
            <span className="pkg__code">{channel.id}</span>
            {isOpen ? (
              <span className="chip chip--open">
                <span className="dot" aria-hidden="true" />
                Aberto
              </span>
            ) : (
              <span className="chip chip--deny">
                <span className="dot" aria-hidden="true" />
                Selado
              </span>
            )}
          </div>
          <h3 className="pkg__title">{channel.title}</h3>
          <p className="pkg__meta">
            {channel.from} · {channel.origin} · {channel.at}
          </p>
        </div>
        <span className="pkg__meta">{channel.meta ?? "texto claro"}</span>
      </header>

      {isOpen ? (
        <div className="pkg__body">
          <div className="prose">
            {channel.body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
            {channel.sign && <p className="prose__sign">{channel.sign}</p>}
          </div>
        </div>
      ) : (
        <SealForm
          cipher={channel.cipher}
          keyDigest={channel.keyDigest}
          onUnlock={onUnlock}
        />
      )}
    </article>
  );
}

function FileCard({ file, isOpen, onUnlock }) {
  return (
    <article className="pkg" data-state={isOpen ? "open" : "sealed"}>
      <header className="pkg__head">
        <div>
          <div className="pkg__id">
            <span className="pkg__code">{file.id}</span>
            {isOpen ? (
              <span className="chip chip--open">
                <span className="dot" aria-hidden="true" />
                Aberto
              </span>
            ) : (
              <span className="chip chip--deny">
                <span className="dot" aria-hidden="true" />
                Selado
              </span>
            )}
          </div>
          <h3 className="pkg__title mono" style={{ fontSize: "13px" }}>
            {file.name}
          </h3>
          <p className="pkg__meta">{file.meta}</p>
        </div>
        <span className="pkg__meta">selo {file.seal}</span>
      </header>

      {isOpen ? (
        <div className="pkg__body">
          <p className="pkg__meta" style={{ letterSpacing: "0.02em" }}>
            {file.body ||
              "Pacote aberto. O conteúdo não foi indexado neste terminal."}
          </p>
        </div>
      ) : (
        <SealForm
          cipher={file.cipher}
          keyDigest={file.keyDigest}
          onUnlock={onUnlock}
        />
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Hub                                                                 */
/* ------------------------------------------------------------------ */

export default function HubScreen({ session, onLogout }) {
  const [moduleId, setModuleId] = useState("comms");
  const [opened, setOpened] = useState(() => new Set(readOpened()));

  function unlock(id) {
    markOpened(id);
    setOpened((previous) => {
      const next = new Set(previous);
      next.add(id);
      return next;
    });
  }

  const active = HUB.modules.find((m) => m.id === moduleId) ?? HUB.modules[0];

  return (
    <div className="hub">
      <aside className="rail">
        <div>
          <p className="label" style={{ margin: "0 0 10px" }}>
            {PROJECT.code}
          </p>
          <h2 className="rail__title">
            Terminal
            <br />
            restrito
          </h2>
        </div>

        <div className="rail__session">
          <div className="railrow">
            <span>Sessão</span>
            <b className="mono">{session?.n ?? "—"}</b>
          </div>
          <div className="railrow">
            <span>Início</span>
            <b className="mono">{session ? clockBRT(session.t) : "—"}</b>
          </div>
          <div className="railrow">
            <span>Operadora</span>
            <b>{PROJECT.operator}</b>
          </div>
        </div>

        <nav className="rail__nav" aria-label="Módulos do terminal">
          {HUB.modules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              className="rail__item"
              aria-current={mod.id === moduleId ? "true" : undefined}
              onClick={() => setModuleId(mod.id)}
            >
              <span className="rail__name">{mod.name}</span>
              <span className="rail__status">{mod.status}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="btn btn--ghost"
          style={{ marginTop: "auto" }}
          onClick={onLogout}
        >
          {HUB.logout}
        </button>
      </aside>

      <div className="pane">
        <div className="pane__head">
          <span className="label">{active.name} · módulo</span>
          <h2 className="pane__title">{active.name}</h2>
        </div>

        <div className="banner">
          <b aria-hidden="true">▲</b>
          <span>{HUB.banner}</span>
        </div>

        {moduleId === "comms" &&
          CHANNELS.map((channel) => (
            <ChannelCard
              key={channel.id}
              channel={channel}
              isOpen={channel.state === "open" || opened.has(channel.id)}
              onUnlock={() => unlock(channel.id)}
            />
          ))}

        {moduleId === "files" &&
          FILES.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              isOpen={opened.has(file.id)}
              onUnlock={() => unlock(file.id)}
            />
          ))}

        {(moduleId === "rules" || moduleId === "index") && (
          <p className="empty">{CLEARED[moduleId].text}</p>
        )}
      </div>
    </div>
  );
}
