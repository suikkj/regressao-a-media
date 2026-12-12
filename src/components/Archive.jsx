import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { SECTORS, puzzlesOfSector, PUZZLE_BY_ID, PUZZLES } from "../content/puzzles.js";
import { PROJECT } from "../content/ram.js";
import {
  PACOTES_POR_SETOR,
  TOTAL_PACOTES,
  lerLog,
  lerNotas,
  lerPistas,
  lerAcessoSetor3,
  lerAcessoSetor4,
  lerEsperaSetor4,
  lerResolvidos,
  marcarSetorConcluido,
  pacoteAnterior,
  pacoteDesbloqueado,
  resolvidosNoSetor,
  restanteEsperaEo,
  restanteEsperaSetor4,
  restanteSetor,
  salvarAcessoSetor3,
  salvarAcessoSetor4,
  salvarEsperaSetor4,
  salvarLog,
  salvarNotas,
  salvarRespostas,
  salvarPistas,
  salvarResolvidos,
  setor4ConcluidoEm,
  setorConcluido,
  setorDesbloqueado,
  setorLiberado,
  ABRE_SETORES,
} from "../lib/progress.js";
import { hhmmss } from "../lib/cadeia.js";
import { clockBRT, dateBRT, now } from "../lib/time.js";
import { lerEoResolvidos } from "../lib/eo.js";
import useNow from "../hooks/useNow.js";
import PuzzleView from "./PuzzleView.jsx";
import DossieView from "./DossieView.jsx";
import AcessoSetor from "./AcessoSetor.jsx";
import Toolkit from "./Toolkit.jsx";
import Antena from "./Antena.jsx";
import Relatorio from "./Relatorio.jsx";
import DownloadJogo from "./DownloadJogo.jsx";
import EnigmasSetor4 from "./EnigmasSetor4.jsx";

const SESSAO_SECRETA = "1af47e403c12";

/* ───────────────────────── relógio ───────────────────────── */

function Relogio() {
  const t = useNow(1000);
  return (
    <span className="ctel__clock mono">
      {dateBRT(t)} · {clockBRT(t)} BRT
    </span>
  );
}

/* ───────────────────────── pips de nível ───────────────────────── */

function Pips({ n }) {
  return (
    <span className="pips" aria-label={`nível ${n} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} data-on={i <= n ? "1" : "0"} />
      ))}
    </span>
  );
}

/* ───────────────────────── cartão de pacote ───────────────────────── */

function Pacote({ puzzle, estado, proximo, onAbrir }) {
  const rotulo =
    estado === "resolvido"
      ? "resolvido"
      : estado === "bloqueado"
        ? "bloqueado"
        : proximo
          ? "próximo"
          : "abrir";

  return (
    <button
      type="button"
      className="pac"
      data-state={estado}
      data-next={proximo && estado === "aberto" ? "1" : "0"}
      onClick={() => onAbrir(puzzle, estado)}
    >
      <span className="pac__top">
        <span className="pac__id">{puzzle.id}</span>
        <Pips n={puzzle.tier} />
      </span>
      <span className="pac__title">{puzzle.title}</span>
      <span className="pac__foot">
        <span>{rotulo}</span>
        <span aria-hidden="true">
          {estado === "resolvido" ? "●" : estado === "bloqueado" ? "×" : "→"}
        </span>
      </span>
    </button>
  );
}

/* ───────────────────────── caderno ───────────────────────── */

function Caderno({ notas, onSalvar }) {
  return (
    <div className="caderno">
      <header className="tool__head">
        <span className="label">memória auxiliar</span>
        <h2 className="tool__title">Caderno</h2>
        <p className="tool__sub">
          Fica salvo neste navegador. Use para as respostas parciais, os números do setor 06 e o
          que você não quer esquecer entre uma sessão e outra.
        </p>
      </header>
      <textarea
        className="caderno__area"
        value={notas.texto ?? ""}
        onChange={(e) => onSalvar({ ...notas, texto: e.target.value })}
        placeholder={
          "setor 01 — cartas…\nsetor 03 — ramal 4 5 1 2…\nsetor 06 — média 32,5…"
        }
        spellCheck={false}
        rows={18}
      />
      <p className="caderno__foot">
        {String(notas.texto ?? "").length} caracteres · salvo automaticamente
      </p>
    </div>
  );
}

/* ───────────────────────── console ───────────────────────── */

export default function Archive({ session, onLogout }) {
  const [resolvidos, setResolvidos] = useState(() => lerResolvidos());
  const [log, setLog] = useState(() => lerLog());
  const [notas, setNotas] = useState(() => lerNotas());
  const [pistas, setPistas] = useState(() => lerPistas());
  const [acesso3, setAcesso3] = useState(() => lerAcessoSetor3());
  const [acesso4, setAcesso4] = useState(() => lerAcessoSetor4());
  const [espera4Em, setEspera4Em] = useState(() => lerEsperaSetor4());
  const [eoResolvidos, setEoResolvidos] = useState(() => lerEoResolvidos());
  const [view, setView] = useState({ kind: "setor", n: 1 });
  const [aviso, setAviso] = useState("");
  const [videoSecreto, setVideoSecreto] = useState(false);
  const cliquesSessao = useRef(0);
  const timerSessao = useRef(null);
  const t = useNow(1000);

  const setorAtual = view.kind === "setor" || view.kind === "puzzle" ? view.n ?? 1 : null;
  const eoCompleto = eoResolvidos.size >= 6;
  const espera4Restante = acesso4 && !ABRE_SETORES ? restanteEsperaSetor4(espera4Em, t) : 0;
  const espera4Ativa = espera4Restante > 0;
  // Enigmas do jogo (EO): abrem 24h depois de o Setor 04 ficar 6/6.
  const eoRestante =
    !ABRE_SETORES && setorConcluido(resolvidos, 4) ? restanteEsperaEo(setor4ConcluidoEm(), t) : 0;
  const eoEsperaAtiva = eoRestante > 0;

  const resolver = useCallback((id, valores) => {
    if (Array.isArray(valores)) salvarRespostas(id, valores);
    const puzzle = PUZZLE_BY_ID[id];
    setResolvidos((antes) => {
      const proximo = new Set(antes);
      proximo.add(id);
      salvarResolvidos(proximo);
      // Sexto pacote do setor: carimba o início do cooldown (3h; zero nos setores 01 a 03).
      if (puzzle && resolvidosNoSetor(proximo, puzzle.sector) >= PACOTES_POR_SETOR) {
        marcarSetorConcluido(puzzle.sector, now());
      }
      return proximo;
    });
    setLog((antes) => {
      const proximo = [{ id, t: Date.now() }, ...antes].slice(0, 24);
      salvarLog(proximo);
      return proximo;
    });
  }, []);

  const pedirPista = useCallback((id, n) => {
    setPistas((antes) => {
      const proximo = { ...antes, [id]: Math.max(antes[id] ?? 0, n) };
      salvarPistas(proximo);
      return proximo;
    });
  }, []);

  const salvarNotasAgora = useCallback((valor) => {
    setNotas(valor);
    salvarNotas(valor);
  }, []);

  const liberarSetor3 = useCallback(() => {
    setAcesso3(true);
    salvarAcessoSetor3();
  }, []);

  const liberarSetor4 = useCallback(() => {
    setAcesso4(true);
    salvarAcessoSetor4();
    const em = salvarEsperaSetor4(now());
    setEspera4Em(em);
  }, []);

  const liberarEo = useCallback((novos) => {
    setEoResolvidos(novos);
    setAviso("");
  }, []);

  function clicarSessaoSecreta() {
    if (videoSecreto) return;
    cliquesSessao.current += 1;
    clearTimeout(timerSessao.current);
    if (cliquesSessao.current >= 3) {
      cliquesSessao.current = 0;
      setVideoSecreto(true);
      return;
    }
    timerSessao.current = setTimeout(() => {
      cliquesSessao.current = 0;
    }, 1200);
  }

  useEffect(() => {
    return () => clearTimeout(timerSessao.current);
  }, []);

  useEffect(() => {
    if (!videoSecreto) return undefined;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function fecharComEsc(evento) {
      if (evento.key === "Escape") setVideoSecreto(false);
    }
    window.addEventListener("keydown", fecharComEsc);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", fecharComEsc);
    };
  }, [videoSecreto]);

  function avisoLacrado(n) {
    const cod = String(n).padStart(2, "0");
    const restante = restanteSetor(resolvidos, n, t);
    if (restante > 0) {
      return `setor ${cod} lacrado — o índice libera em ${hhmmss(restante)}.`;
    }
    if (n === 5 && !eoCompleto && setorConcluido(resolvidos, 4)) {
      if (eoEsperaAtiva) {
        return `setor 05 lacrado — os selos EO do setor 04 abrem em ${hhmmss(eoRestante)}.`;
      }
      return "setor 05 lacrado — conclua os seis selos EO do setor 04.";
    }
    return `setor ${cod} lacrado — conclua os ${PACOTES_POR_SETOR} pacotes do setor ${String(n - 1).padStart(2, "0")}.`;
  }

  function abrirPacote(puzzle, estado) {
    if (estado === "bloqueado") {
      const anterior = pacoteAnterior(puzzle);
      if (anterior && !resolvidos.has(anterior.id)) {
        setAviso(`${puzzle.id} lacrado — conclua o ${anterior.id} primeiro.`);
      } else {
        setAviso(avisoLacrado(puzzle.sector));
      }
      return;
    }
    setAviso("");
    setView({ kind: "puzzle", id: puzzle.id, n: puzzle.sector });
  }

  function irParaSetor(n) {
    if (!setorLiberado(resolvidos, n, t, eoResolvidos)) {
      setAviso(avisoLacrado(n));
      return;
    }
    setAviso("");
    setView({ kind: "setor", n });
  }

  const total = resolvidos.size;
  const pct = Math.round((total / TOTAL_PACOTES) * 100);
  const setoresConcluidos = useMemo(
    () => SECTORS.map((s) => setorConcluido(resolvidos, s.n)),
    [resolvidos]
  );

  // Coreografia de entrada: cada troca de vista reencena a lista.
  const mainRef = useRef(null);
  useEffect(() => {
    const raiz = mainRef.current;
    if (!raiz) return undefined;
    raiz.scrollTop = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const alvos = raiz.querySelectorAll(
      ".sec__head > *, .pac, .inst, .pz__head, .antena__head > *, .antena__tabs, .doc__head > *"
    );
    if (!alvos.length) return undefined;
    const tw = gsap.fromTo(
      alvos,
      { y: 12, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.46,
        stagger: 0.028,
        ease: "power2.out",
        clearProps: "all",
        overwrite: true,
      }
    );
    return () => tw.kill();
  }, [view]);

  const conteudo = useMemo(() => {
    if (view.kind === "puzzle") {
      const puzzle = PUZZLE_BY_ID[view.id];
      if (!puzzle) return null;
      const irmaos = puzzlesOfSector(puzzle.sector);
      const posicao = irmaos.findIndex((p) => p.id === puzzle.id);
      let proximo = posicao >= 0 ? irmaos[posicao + 1] ?? null : null;
      if (!proximo && puzzle.sector < SECTORS.length && setorLiberado(resolvidos, puzzle.sector + 1, t, eoResolvidos)) {
        proximo = puzzlesOfSector(puzzle.sector + 1)[0] ?? null;
      }
      return (
        <PuzzleView
          key={puzzle.id}
          puzzle={puzzle}
          resolvido={resolvidos.has(puzzle.id)}
          pistasReveladas={pistas[puzzle.id] ?? 0}
          onPedirPista={(n) => pedirPista(puzzle.id, n)}
          onResolver={resolver}
          onAbrirDossie={(id) => setView({ kind: "doc", id, n: puzzle.sector, voltarPara: puzzle.id })}
          onVoltar={() => setView({ kind: "setor", n: puzzle.sector })}
          proximo={proximo}
          onProximo={proximo ? () => setView({ kind: "puzzle", id: proximo.id, n: proximo.sector }) : undefined}
        />
      );
    }

    if (view.kind === "doc") {
      return (
        <DossieView
          id={view.id}
          onVoltar={() => setView({ kind: "puzzle", id: view.voltarPara ?? "RAM-001", n: view.n ?? 1 })}
        />
      );
    }

    if (view.kind === "tools") return <Toolkit />;
    if (view.kind === "antena") return <Antena />;
    if (view.kind === "relatorio") return <Relatorio setoresConcluidos={setoresConcluidos} tudoAberto={ABRE_SETORES} />;
    if (view.kind === "notas") return <Caderno notas={notas} onSalvar={salvarNotasAgora} />;

    const setor = SECTORS.find((s) => s.n === (view.n ?? 1)) ?? SECTORS[0];
    const lista = puzzlesOfSector(setor.n);
    const liberado = setorLiberado(resolvidos, setor.n, t, eoResolvidos);
    const desbloqueado = setorDesbloqueado(resolvidos, setor.n);
    const protegido =
      !ABRE_SETORES &&
      liberado &&
      ((setor.n === 3 && !acesso3) || (setor.n === 4 && !acesso4));
    const feitos = resolvidosNoSetor(resolvidos, setor.n);
    const completo = setorConcluido(resolvidos, setor.n);
    const restante = restanteSetor(resolvidos, setor.n, t);
    const proximoRestante =
      setor.n < SECTORS.length ? restanteSetor(resolvidos, setor.n + 1, t) : 0;
    const proximoId = lista.find((p) => !resolvidos.has(p.id))?.id ?? null;

    return (
      <div className="sec">
        <header className="sec__head">
          <div className="sec__crumb">
            <span className="label">arquivo</span>
            <span className="sec__slash">/</span>
            <span className="label">{setor.code}</span>
          </div>

          <div className="sec__titlebar">
            <h2 className="sec__title">
              {desbloqueado ? setor.name : "[CRIPTOGRAFADO]"}
            </h2>
            <span
              className={
                !liberado ||
                protegido ||
                (setor.n === 4 && espera4Ativa) ||
                setor.state === "corrompido" ||
                setor.state === "ausente"
                  ? "chip chip--deny"
                  : "chip chip--open"
              }
            >
              <span className="dot" aria-hidden="true" />
              {!liberado
                ? "lacrado"
                : protegido
                  ? "protegido"
                  : setor.n === 4 && espera4Ativa
                    ? "em espera"
                    : setor.state}
            </span>
          </div>

          <p className="sec__intro">{setor.intro}</p>

          <div className="sec__stats">
            <div className="sec__stat">
              <span className="label">pacotes</span>
              <b className="mono">
                {feitos} <i>/ {PACOTES_POR_SETOR}</i>
              </b>
            </div>
            <div className="sec__stat">
              <span className="label">nível</span>
              <b className="mono">
                {setor.tier[0]}–{setor.tier[1]}
              </b>
            </div>
            <div className="sec__stat sec__stat--wide">
              <span className="label">reconstrução do setor</span>
              <span className="sec__meter">
                <i style={{ width: `${(feitos / PACOTES_POR_SETOR) * 100}%` }} />
              </span>
            </div>
          </div>
        </header>

        {protegido ? (
          <AcessoSetor
            setor={setor.n}
            onLiberar={setor.n === 4 ? liberarSetor4 : liberarSetor3}
          />
        ) : setor.n === 4 && espera4Ativa ? (
          <div className="espera-setor4" role="status" aria-live="polite">
            <span className="label">setor 04 / canal aceito</span>
            <h3 className="espera-setor4__title">Senha aceita.</h3>
            <p className="espera-setor4__sub">
              A porta abriu; o arquivo ainda está selando os pacotes. Esta espera
              é de 12 horas e não depende de manter a aba aberta.
            </p>
            <div className="espera-setor4__clock mono">{hhmmss(espera4Restante)}</div>
            <p className="espera-setor4__pe">
              O contador fica salvo neste navegador. Ao terminar, os seis pacotes
              aparecem automaticamente.
            </p>
          </div>
        ) : (
          <>
        {!liberado && (
          <div className="banner">
            <b aria-hidden="true">▲</b>
            <span>
              {setor.n === 1 ? (
                <>Setor lacrado — o índice ainda não liberou nenhum setor.</>
              ) : restante > 0 ? (
                <>
                  Setor lacrado — o índice libera em{" "}
                  <b className="mono">{hhmmss(restante)}</b>.
                </>
              ) : setor.n === 5 && !eoCompleto && setorConcluido(resolvidos, 4) ? (
                eoEsperaAtiva ? (
                  <>
                    Setor lacrado — os selos EO do Setor 04 abrem em{" "}
                    <b className="mono">{hhmmss(eoRestante)}</b>.
                  </>
                ) : (
                  <>
                    Setor lacrado — conclua os seis selos EO do Setor 04.
                  </>
                )
              ) : (
                <>
                  Setor lacrado. Conclua os {PACOTES_POR_SETOR} pacotes do setor{" "}
                  {String(setor.n - 1).padStart(2, "0")} para que o índice libere
                  este.
                </>
              )}
            </span>
          </div>
        )}

        {liberado && completo && setor.n < SECTORS.length && (
          <div className="banner banner--ok">
            <b aria-hidden="true">✓</b>
            <span>
              Setor concluído.{" "}
              {proximoRestante > 0 ? (
                <>
                  O setor {String(setor.n + 1).padStart(2, "0")} abre em{" "}
                  <b className="mono">{hhmmss(proximoRestante)}</b>.
                </>
              ) : (
                <>
                  O setor {String(setor.n + 1).padStart(2, "0")} já está aberto.
                </>
              )}
            </span>
          </div>
        )}

        {aviso && (
          <p className="msg msg--deny" role="status">
            {aviso}
          </p>
        )}

        <div className="cards">
          {lista.map((p) => (
            <Pacote
              key={p.id}
              puzzle={p}
              proximo={p.id === proximoId}
              estado={
                resolvidos.has(p.id)
                  ? "resolvido"
                  : liberado && pacoteDesbloqueado(resolvidos, p)
                    ? "aberto"
                    : "bloqueado"
              }
              onAbrir={abrirPacote}
            />
          ))}
        </div>

        {setor.n === 4 && liberado && setorConcluido(resolvidos, 4) && (
          <div className="pos-setor4">
            <DownloadJogo />
            {setor.n === 4 && eoEsperaAtiva ? (
              <div className="espera-setor4 espera-eo" role="status" aria-live="polite">
                <span className="label">setor 04 / enigmas do jogo</span>
                <h3 className="espera-setor4__title">Setor concluído.</h3>
                <p className="espera-setor4__sub">
                  Os enigmas do jogo abrem 24 horas depois do sexto pacote. A espera
                  não depende de manter a aba aberta; o jogo já pode ser baixado.
                </p>
                <div className="espera-setor4__clock mono">{hhmmss(eoRestante)}</div>
                <p className="espera-setor4__pe">
                  O contador fica salvo neste navegador. Ao terminar, os selos EO
                  aparecem automaticamente.
                </p>
              </div>
            ) : (
              <EnigmasSetor4 onResolvido={liberarEo} />
            )}
          </div>
        )}
          </>
        )}
      </div>
    );
  }, [view, resolvidos, pistas, notas, aviso, setorAtual, pedirPista, resolver, salvarNotasAgora, acesso3, liberarSetor3, t, setoresConcluidos, eoResolvidos]);

  return (
    <div className="console">
      <aside className="crail">
        <div className="crail__head">
          <span className="label">{PROJECT.code} · arquivo</span>
          <h1 className="crail__title">Índice</h1>
          <div className="crail__count">
            <b className="mono">{total}</b>
            <span className="mono">/ {TOTAL_PACOTES}</span>
          </div>
          <div className="crail__meter">
            <i style={{ width: `${pct}%` }} />
          </div>
          <span className="crail__sub">pacotes rompidos</span>
        </div>

        <nav className="crail__sectors" aria-label="Setores">
          {SECTORS.map((s) => {
            const liberado = setorLiberado(resolvidos, s.n, t, eoResolvidos);
            const desbloqueado = setorDesbloqueado(resolvidos, s.n);
            const feitos = resolvidosNoSetor(resolvidos, s.n);
            const restante = restanteSetor(resolvidos, s.n, t);
            const faltaEo = s.n === 5 && !eoCompleto && setorConcluido(resolvidos, 4);
            const esperaS4 = s.n === 4 ? espera4Restante : 0;
            return (
              <button
                key={s.n}
                type="button"
                className="sitem"
                data-locked={liberado ? "0" : "1"}
                data-espera={restante > 0 || esperaS4 > 0 || (faltaEo && eoEsperaAtiva) ? "1" : "0"}
                data-eo={faltaEo ? "1" : "0"}
                aria-current={
                  (view.kind === "setor" || view.kind === "puzzle") && setorAtual === s.n
                    ? "true"
                    : undefined
                }
                onClick={() => irParaSetor(s.n)}
              >
                <span className="sitem__n mono">{String(s.n).padStart(2, "0")}</span>
                <span className="sitem__body">
                  <span className="sitem__name">
                    {desbloqueado ? s.name : "[CRIPTOGRAFADO]"}
                  </span>
                  <span className="sitem__bar">
                    <i style={{ width: `${(feitos / PACOTES_POR_SETOR) * 100}%` }} />
                  </span>
                </span>
                <span className="sitem__n2 mono">
                  {esperaS4 > 0
                    ? hhmmss(esperaS4)
                    : liberado
                      ? `${feitos}/${PACOTES_POR_SETOR}`
                      : restante > 0
                        ? hhmmss(restante)
                        : faltaEo
                          ? eoEsperaAtiva
                            ? hhmmss(eoRestante)
                            : "EO"
                          : "×"}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="crail__foot">
          <button
            type="button"
            className="crail__btn crail__btn--antena"
            aria-current={view.kind === "antena" ? "true" : undefined}
            onClick={() => setView({ kind: "antena" })}
          >
            Antena
          </button>
          <button
            type="button"
            className="crail__btn"
            aria-current={view.kind === "relatorio" ? "true" : undefined}
            onClick={() => setView({ kind: "relatorio" })}
          >
            Relatório
          </button>
          <button
            type="button"
            className="crail__btn"
            aria-current={view.kind === "tools" ? "true" : undefined}
            onClick={() => setView({ kind: "tools" })}
          >
            Ferramentas
          </button>
          <button
            type="button"
            className="crail__btn"
            aria-current={view.kind === "notas" ? "true" : undefined}
            onClick={() => setView({ kind: "notas" })}
          >
            Caderno
          </button>
          <button type="button" className="crail__btn crail__btn--out" onClick={onLogout}>
            Encerrar sessão
          </button>
        </div>
      </aside>

      <main className="cmain" ref={mainRef}>
        <div className="scanline" aria-hidden="true" />
        {conteudo}
      </main>

      <aside className="ctel">
        <div className="ctel__block">
          <span className="label">sessão</span>
          {session?.n === SESSAO_SECRETA ? (
            <button
              type="button"
              className="ctel__code ctel__code--secret"
              onClick={clicarSessaoSecreta}
              aria-label="Sessão"
            >
              {session.n}
            </button>
          ) : (
            <code className="ctel__code">{session?.n ?? "—"}</code>
          )}
          {session?.f ? (
            <span className="ctel__small">origem: acesso forçado</span>
          ) : null}
          <Relogio />
        </div>

        <div className="ctel__block">
          <span className="label">índice reconstruído</span>
          <div className="ctel__big mono">{pct}%</div>
          <span className="ctel__small">
            {total} de {TOTAL_PACOTES} pacotes · {SECTORS.filter((s) => setorLiberado(resolvidos, s.n, t, eoResolvidos)).length} de {SECTORS.length} setores
          </span>
        </div>

        <div className="ctel__block">
          <span className="label">últimos selos</span>
          {log.length === 0 && <span className="ctel__small">nenhum selo rompido ainda</span>}
          <ul className="ctel__log">
            {log.slice(0, 6).map((e) => (
              <li key={`${e.id}-${e.t}`}>
                <b>{e.id}</b>
                <span>{clockBRT(e.t)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ctel__block">
          <span className="label">integridade</span>
          <div className="ctel__bars" aria-hidden="true">
            {PUZZLES.map((p) => (
              <i key={p.id} data-on={resolvidos.has(p.id) ? "1" : "0"} title={p.id} />
            ))}
          </div>
          <span className="ctel__small">
            falhas registradas: {PUZZLES.length - total} · setor 03 corrompido
          </span>
        </div>
      </aside>

      {videoSecreto ? (
        <div
          className="video-secreto"
          role="dialog"
          aria-modal="true"
          aria-label="Vídeo reservado"
          onClick={(evento) => {
            if (evento.target === evento.currentTarget) setVideoSecreto(false);
          }}
        >
          <div className="video-secreto__caixa">
            <div className="video-secreto__head">
              <span className="label">canal reservado / vídeo</span>
              <button
                type="button"
                className="video-secreto__fechar"
                onClick={() => setVideoSecreto(false)}
              >
                fechar
              </button>
            </div>
            <video
              src="/videos/oribela.mp4"
              controls
              autoPlay
              playsInline
              preload="metadata"
            >
              Seu navegador não reproduz este vídeo.
            </video>
          </div>
        </div>
      ) : null}
    </div>
  );
}
