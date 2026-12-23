import { useEffect, useRef, useState } from "react";
import QuebraCabeca from "./mini/QuebraCabeca.jsx";
import MorseAudio from "./mini/MorseAudio.jsx";
import Disco from "./mini/Disco.jsx";
import AudioPlayer from "./AudioPlayer.jsx";
import { Sintonia } from "./mini/Sintonia.jsx";
import { SintoniaProva } from "./mini/SintoniaProva.jsx";
import { VERIFICACOES, verificacaoPara } from "./mini/verificacoes/index.js";
import ProvasRam017 from "./mini/ProvasRam017.jsx";
import { conferir, lerRespostas } from "../lib/progress.js";
import { abrirDesvio, abrirRecompensa } from "../lib/reward.js";
import { DOSSIE_BY_ID } from "../content/dossies.js";

/* ───────────────────────── artefatos ───────────────────────── */

function Texto({ a }) {
  const bloqueado = a.copiavel === false;
  return (
    <div className="artifact">
      <div className="artifact__bar">
        <span className="label">{a.label}</span>
        <span className="artifact__hint">{bloqueado ? "não copiável" : "copiável"}</span>
      </div>
      <pre
        className={`artifact__text${bloqueado ? " artifact__text--naocopiavel" : ""}`}
        onCopy={bloqueado ? (evento) => evento.preventDefault() : undefined}
      >
        {a.v}
      </pre>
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
      <AudioPlayer src={a.src} rotulo={a.name} />
    </div>
  );
}

function Imagem({ a }) {
  if (a.organizer) return <QuebraCabeca a={a} />;
  if (a.baixavel === false) {
    return (
      <figure className="artifact artifact--img artifact--fixa" onContextMenu={(e) => e.preventDefault()}>
        <div className="artifact__bar">
          <span className="label">{a.name}</span>
          <span className="artifact__hint">não baixável</span>
        </div>
        <img src={a.src} alt={a.name} draggable={false} />
      </figure>
    );
  }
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

function Video({ a }) {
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
      <video className="artifact__video" src={a.src} controls playsInline preload="metadata" />
    </div>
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

function Sinal({ a, puzzleId = "RAM-010" }) {
  const chave = `ram.sinal.${puzzleId}`;
  const [aberto, setAberto] = useState(() => {
    try {
      return localStorage.getItem(chave) === "1";
    } catch {
      return false;
    }
  });

  function liberar() {
    setAberto(true);
    try {
      localStorage.setItem(chave, "1");
    } catch {
      /* modo privado */
    }
  }

  const Calibragem = a.sintoniaNova ? SintoniaProva : Sintonia;
  return (
    <div className="artifact artifact--sinal">
      <div className="artifact__bar">
        <span className="label">{a.label}</span>
        <span className="artifact__hint">{a.meta}</span>
      </div>
      {aberto ? null : (
        <Calibragem
          fase={{ cod: puzzleId, func: "RECEPTOR", nome: "Sinal Intermitente" }}
          onWin={liberar}
        />
      )}
      {aberto ? (
        <MorseAudio
          a={{
            label: "sinal intermitente",
            meta: a.meta ?? "captura",
            phrase: a.phrase ?? a.hex,
            inverter: a.inverter,
          }}
        />
      ) : null}
      {aberto ? (
        <p className="inst__nota">O receptor liberou o sinal. Nada mais foi recebido.</p>
      ) : null}
    </div>
  );
}

function Artefato({ a, onAbrirDossie, puzzleId, onResolver }) {
  if (a.k === "text") return <Texto a={a} />;
  if (a.k === "audio") return <Audio a={a} />;
  if (a.k === "morseAudio") return <MorseAudio a={a} />;
  if (a.k === "songs") return <Disco a={a} />;
  if (a.k === "image") return <Imagem a={a} />;
  if (a.k === "video") return <Video a={a} />;
  if (a.k === "file") return <Arquivo a={a} />;
  if (a.k === "doc") return <Documento a={a} onAbrir={onAbrirDossie} />;
  if (a.k === "sinal") return <Sinal a={a} puzzleId={puzzleId} />;
  if (a.k === "provas")
    return <ProvasRam017 onWin={() => onResolver?.(puzzleId, [])} />;
  return null;
}

/* ───────────────────────── pistas ───────────────────────── */

function DesafioPista({ n, puzzle, onWin, onFechar }) {
  const [resolvido, setResolvido] = useState(false);
  const numero = Number(String(puzzle.id).replace(/\D/g, "")) || 1;
  const { Comp, nome, func } = verificacaoPara(numero, n) ?? VERIFICACOES[0];
  const fase = { cod: `PST-0${n}`, func, nome };

  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const aoTeclar = (evento) => {
      if (evento.key === "Escape" && !resolvido) onFechar();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [onFechar, resolvido]);

  function venceu() {
    if (resolvido) return;
    setResolvido(true);
    setTimeout(onWin, 650);
  }

  return (
    <div
      className="desafio"
      role="dialog"
      aria-modal="true"
      aria-labelledby="desafio-tag"
      onClick={(evento) => {
        if (evento.target === evento.currentTarget && !resolvido) onFechar();
      }}
    >
      <div className="desafio__caixa">
        <div className="desafio__head">
          <span className="desafio__tag" id="desafio-tag">
            verificação de acesso · pista {n}
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--mini"
            onClick={onFechar}
            disabled={resolvido}
            autoFocus
          >
            fechar
          </button>
        </div>
        <p className="desafio__nota">
          resolva a verificação para liberar a pista {n}. a pista não aparece antes disso.
        </p>
        <Comp fase={fase} onWin={venceu} />
        {resolvido ? <p className="desafio__ok">acesso liberado — pista {n} desbloqueada.</p> : null}
      </div>
    </div>
  );
}

function Pistas({ puzzle, reveladas, onPedir }) {
  const [desafio, setDesafio] = useState(null);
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
        <button type="button" className="hints__btn" onClick={() => setDesafio(proxima)}>
          {reveladas === 0
            ? "pedir primeira pista"
            : `pedir pista ${proxima} de ${puzzle.hints.length}`}
        </button>
      ) : (
        <p className="hints__end">sem mais pistas. o arquivo considera que você já tem o bastante.</p>
      )}

      {desafio ? (
        <DesafioPista
          n={desafio}
          puzzle={puzzle}
          onWin={() => {
            onPedir(desafio);
            setDesafio(null);
          }}
          onFechar={() => setDesafio(null)}
        />
      ) : null}
    </section>
  );
}

/* ───────────────────────── terminal do pacote ───────────────────────── */

const URL_RECOMPENSA = /https?:\/\/[^\s]+/;

function idYoutube(url) {
  const achado = String(url).match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return achado ? achado[1] : "";
}

/** Recompensa em texto; se houver link, também vira um cartão clicável. */
function Recompensa({ texto }) {
  if (!texto) {
    return <p className="reward__text">decifrando recompensa…</p>;
  }

  const url = texto.match(URL_RECOMPENSA)?.[0] ?? "";
  const titulo = (url ? texto.replace(url, "") : texto).trim();
  const video = idYoutube(url);

  return (
    <>
      {titulo ? <p className="reward__text">{titulo}</p> : null}
      {video ? (
        <div className="reward__video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video}`}
            title={titulo || "Vídeo da recompensa"}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : null}
      {url ? (
        <a
          className="artifact__dl reward__link"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          abrir no YouTube
        </a>
      ) : null}
    </>
  );
}

export default function PuzzleView({
  puzzle,
  resolvido,
  pistasReveladas,
  onPedirPista,
  onResolver,
  onAbrirDossie,
  onVoltar,
  proximo,
  onProximo,
}) {
  const [valores, setValores] = useState(() => puzzle.fields.map(() => ""));
  const [estado, setEstado] = useState(resolvido ? "resolvido" : "idle");
  const [erros, setErros] = useState([]);
  const [tentativas, setTentativas] = useState(0);
  const [recompensa, setRecompensa] = useState(null);
  const [desvio, setDesvio] = useState(null);
  const gracaRef = useRef(false);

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

  // RAM-006: Amazing Grace (versão horror) uma única vez, a 45%.
  // O sessionStorage evita que a música volte quando o jogador reabre o pacote.
  useEffect(() => {
    if (puzzle.id !== "RAM-006" || !resolvido || gracaRef.current) return undefined;
    try {
      if (sessionStorage.getItem("ram.graca.tocada")) return undefined;
      sessionStorage.setItem("ram.graca.tocada", "1");
    } catch {
      /* modo privado: toca mesmo assim, uma vez por montagem */
    }
    gracaRef.current = true;
    const audio = new Audio(`${import.meta.env.BASE_URL}arquivos/amazing_grace_horror.mp3`);
    audio.volume = 0.45;
    audio.loop = false;
    audio.play().catch(() => {});
    return () => {
      audio.pause();
    };
  }, [puzzle.id, resolvido]);

  const ocupado = estado === "checando";

  function mudar(i, v) {
    setValores((antes) => antes.map((x, j) => (j === i ? v : x)));
    if (erros.includes(i)) setErros((e) => e.filter((n) => n !== i));
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (ocupado || resolvido) return;

    setEstado("checando");
    setDesvio(null);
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
      const url = await abrirDesvio(puzzle.id, valores[0]);
      if (url) {
        setDesvio(url);
        const aba = window.open(url, "_blank");
        if (aba) aba.opener = null;
      }
    }
  }

  return (
    <div className="pz">
      <div className="pz__nav">
        <button type="button" className="linkback" onClick={onVoltar}>
          ← setor {String(puzzle.sector).padStart(2, "0")}
        </button>
        {proximo ? (
          <button type="button" className="pz__next" onClick={onProximo}>
            <span>{proximo.sector !== puzzle.sector ? "próximo setor" : "próximo"}</span>
            <b>{proximo.id}</b>
            <span aria-hidden="true">→</span>
          </button>
        ) : null}
      </div>

      <header className="pz__head">
        <div className="pz__id">
          <span className="pz__code">{puzzle.id}</span>
          <span className={`pz__tier t${puzzle.tier}`}>nível {puzzle.tier}</span>
          {resolvido && <span className="pz__state">resolvido</span>}
        </div>
        <h2 className="pz__title">{puzzle.title}</h2>
        {puzzle.brief ? <p className="pz__brief">{puzzle.brief}</p> : null}
      </header>

      {(puzzle.artifacts ?? []).length > 0 && (
        <section className="pz__artifacts" aria-label="Artefatos">
          {puzzle.artifacts.map((a, i) => (
            <Artefato
              key={`${puzzle.id}-a-${i}`}
              a={a}
              puzzleId={puzzle.id}
              onAbrirDossie={onAbrirDossie}
              onResolver={onResolver}
            />
          ))}
        </section>
      )}

      {resolvido ? (
        <section className="reward">
          <div className="reward__bar">
            <span className="label">selo rompido</span>
            <span className="reward__id">{puzzle.id}</span>
          </div>
          {puzzle.semRecompensa ? (
            <p className="inst__nota">sem recompensa anexada a este pacote.</p>
          ) : (
            <Recompensa texto={recompensa} />
          )}
          {proximo ? (
            <div className="reward__foot">
              <button type="button" className="btn btn--mini" onClick={onProximo}>
                <span>{proximo.sector !== puzzle.sector ? "próximo setor" : "próximo pacote"} · {proximo.id}</span>
                <span className="btn__arrow" aria-hidden="true">→</span>
              </button>
            </div>
          ) : null}
        </section>
      ) : puzzle.fields.length === 0 ? (
        <p className="inst__nota">
          Este pacote não tem pergunta: conclua a sequência de provas para
          liberá-lo.
        </p>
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
            {desvio ? (
              <a className="artifact__dl" href={desvio} target="_blank" rel="noopener noreferrer">
                algo respondeu do outro lado
              </a>
            ) : null}
          </div>
        </form>
      )}

      {puzzle.hints.length ? (
        <Pistas puzzle={puzzle} reveladas={pistasReveladas} onPedir={onPedirPista} />
      ) : null}
    </div>
  );
}
