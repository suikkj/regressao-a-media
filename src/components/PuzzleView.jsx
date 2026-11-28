import { useEffect, useState } from "react";
import { conferir, lerRespostas } from "../lib/progress.js";
import { abrirRecompensa } from "../lib/reward.js";
import { DOSSIE_BY_ID } from "../content/dossies.js";

/* ───────────────────────── artefatos ───────────────────────── */

function Texto({ a }) {
  return (
    <div className="artifact">
      <div className="artifact__bar">
        <span className="label">{a.label}</span>
        <span className="artifact__hint">copiável</span>
      </div>
      <pre className="artifact__text">{a.v}</pre>
    </div>
  );
}

function Audio({ a }) {
  return (
    <div className="artifact">
      <div className="artifact__bar">
        <span className="label">{a.name}</span>
        <span className="artifact__hint">
          {a.meta}
          <a className="artifact__dl" href={a.src} download>
            baixar
          </a>
        </span>
      </div>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio className="artifact__audio" controls preload="metadata" src={a.src}>
        Seu navegador não toca áudio.
      </audio>
    </div>
  );
}

function Imagem({ a }) {
  return (
    <figure className="artifact artifact--img">
      <div className="artifact__bar">
        <span className="label">{a.name}</span>
        <span className="artifact__hint">
          {a.meta}
          <a className="artifact__dl" href={a.src} download>
            baixar
          </a>
        </span>
      </div>
      <a href={a.src} target="_blank" rel="noreferrer" title="abrir em tamanho real">
        <img src={a.src} alt={a.name} loading="lazy" />
      </a>
      <figcaption className="artifact__hint">clique para abrir em tamanho real</figcaption>
    </figure>
  );
}

function Arquivo({ a }) {
  return (
    <a className="artifact artifact--file" href={a.src} download>
      <span className="artifact__fileicon" aria-hidden="true">
        ▤
      </span>
      <span>
        <b>{a.name}</b>
        <i>{a.meta}</i>
      </span>
      <span className="artifact__arrow" aria-hidden="true">
        ↓
      </span>
    </a>
  );
}

function Documento({ a, onAbrir }) {
  const d = DOSSIE_BY_ID[a.id];
  return (
    <button type="button" className="artifact artifact--doc" onClick={() => onAbrir(a.id)}>
      <span className="artifact__fileicon" aria-hidden="true">
        ❖
      </span>
      <span>
        <b>{d?.title ?? a.id}</b>
        <i>{d?.code ?? ""} · dossiê do acervo</i>
      </span>
      <span className="artifact__arrow" aria-hidden="true">
        →
      </span>
    </button>
  );
}

function Artefato({ a, onAbrirDossie }) {
  if (a.k === "text") return <Texto a={a} />;
  if (a.k === "audio") return <Audio a={a} />;
  if (a.k === "image") return <Imagem a={a} />;
  if (a.k === "file") return <Arquivo a={a} />;
  if (a.k === "doc") return <Documento a={a} onAbrir={onAbrirDossie} />;
  return null;
}

/* ───────────────────────── pistas ───────────────────────── */

function Pistas({ puzzle, reveladas, onPedir }) {
  const proxima = reveladas + 1;
  return (
    <section className="hints" aria-label="Pistas">
      <div className="hints__head">
        <span className="label">Pistas</span>
        <span className="hints__count">
          {reveladas} / {puzzle.hints.length}
        </span>
      </div>

      {puzzle.hints.slice(0, reveladas).map((h, i) => (
        <p className="hints__item" key={h.slice(0, 16)}>
          <span className="hints__n">{i + 1}</span>
          {h}
        </p>
      ))}

      {reveladas < puzzle.hints.length ? (
        <button type="button" className="hints__btn" onClick={() => onPedir(proxima)}>
          {reveladas === 0
            ? "pedir primeira pista"
            : `pedir pista ${proxima} de ${puzzle.hints.length}`}
        </button>
      ) : (
        <p className="hints__end">sem mais pistas. o arquivo considera que você já tem o bastante.</p>
      )}
    </section>
  );
}

/* ───────────────────────── terminal do pacote ───────────────────────── */

export default function PuzzleView({
  puzzle,
  resolvido,
  pistasReveladas,
  onPedirPista,
  onResolver,
  onAbrirDossie,
  onVoltar,
}) {
  const [valores, setValores] = useState(() => puzzle.fields.map(() => ""));
  const [estado, setEstado] = useState(resolvido ? "resolvido" : "idle");
  const [erros, setErros] = useState([]);
  const [tentativas, setTentativas] = useState(0);
  const [recompensa, setRecompensa] = useState(null);

  // A recompensa é cifrada com a própria resposta: só abre com a chave certa.
  useEffect(() => {
    if (!resolvido || recompensa) return undefined;
    let vivo = true;
    const guardadas = lerRespostas()[puzzle.id] ?? valores;
    abrirRecompensa(puzzle.id, guardadas?.[0]).then((texto) => {
      if (vivo && texto) setRecompensa(texto);
    });
    return () => {
      vivo = false;
    };
  }, [resolvido, puzzle.id, valores, recompensa]);

  const ocupado = estado === "checando";

  function mudar(i, v) {
    setValores((antes) => antes.map((x, j) => (j === i ? v : x)));
    if (erros.includes(i)) setErros((e) => e.filter((n) => n !== i));
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (ocupado || resolvido) return;

    setEstado("checando");
    const resultado = await conferir(puzzle.id, valores);
    setTentativas((n) => n + 1);

    if (resultado.ok) {
      setEstado("resolvido");
      const texto = await abrirRecompensa(puzzle.id, valores[0]);
      if (texto) setRecompensa(texto);
      onResolver(puzzle.id, valores);
    } else {
      setEstado("erro");
      setErros(resultado.erros);
    }
  }

  return (
    <div className="pz">
      <button type="button" className="linkback" onClick={onVoltar}>
        ← setor {String(puzzle.sector).padStart(2, "0")}
      </button>

      <header className="pz__head">
        <div className="pz__id">
          <span className="pz__code">{puzzle.id}</span>
          <span className={`pz__tier t${puzzle.tier}`}>nível {puzzle.tier}</span>
          {resolvido && <span className="pz__state">resolvido</span>}
        </div>
        <h2 className="pz__title">{puzzle.title}</h2>
        <p className="pz__brief">{puzzle.brief}</p>
      </header>

      {(puzzle.artifacts ?? []).length > 0 && (
        <section className="pz__artifacts" aria-label="Artefatos">
          {puzzle.artifacts.map((a, i) => (
            <Artefato key={`${puzzle.id}-a-${i}`} a={a} onAbrirDossie={onAbrirDossie} />
          ))}
        </section>
      )}

      {resolvido ? (
        <section className="reward">
          <div className="reward__bar">
            <span className="label">selo rompido</span>
            <span className="reward__id">{puzzle.id}</span>
          </div>
          <p className="reward__text">
            {recompensa ?? "decifrando recompensa…"}
          </p>
        </section>
      ) : (
        <form className="pz__form" onSubmit={enviar}>
          {puzzle.fields.map((rotulo, i) => (
            <label className={`pz__field ${erros.includes(i) ? "is-erro" : ""}`} key={rotulo}>
              <span className="pz__flabel">{rotulo}</span>
              <input
                value={valores[i]}
                onChange={(e) => mudar(i, e.target.value)}
                placeholder="digite a resposta"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                disabled={ocupado}
                autoFocus={i === 0}
              />
            </label>
          ))}

          <div className="pz__actions">
            <button
              type="submit"
              className={estado === "erro" ? "btn btn--erro" : "btn"}
              disabled={ocupado}
            >
              <span>
                {estado === "checando"
                  ? "verificando…"
                  : estado === "erro"
                    ? "chave rejeitada"
                    : "selar resposta"}
              </span>
              <span className="btn__arrow" aria-hidden="true">
                →
              </span>
            </button>
            <span className="pz__tries">
              {tentativas === 0 ? "0 tentativas" : `${tentativas} tentativa(s)`}
            </span>
          </div>

          <div aria-live="polite">
            {estado === "erro" && (
              <p className="msg msg--deny">
                {puzzle.fields.length === 1
                  ? "resposta rejeitada. o índice não devolve pista — só recusa."
                  : erros.length === puzzle.fields.length
                    ? "nenhum campo confere. revise o artefato inteiro antes de tentar de novo."
                    : `campo${erros.length > 1 ? "s" : ""} ${erros.map((n) => n + 1).join(", ")} não confere${erros.length > 1 ? "m" : ""}.`}
              </p>
            )}
          </div>
        </form>
      )}

      <Pistas puzzle={puzzle} reveladas={pistasReveladas} onPedir={onPedirPista} />
    </div>
  );
}
