import { useCallback, useEffect, useRef, useState } from "react";
import {
  FASES,
  TOTAL,
  lerCadeia,
  faseAtual,
  liberada,
  restanteMs,
  concluir,
  completa,
  hhmmss,
  abrirEnsaio,
  ensaioParaRetomar,
} from "../lib/cadeia.js";
import { ENSAIOS } from "./mini/ensaios.jsx";

/**
 * CADEIA — oito ensaios que abrem o terminal antes da hora.
 *
 * A fase 1 nasce aberta. Cada conclusão agenda a próxima; o portão é de seis
 * horas, comprimido se o jogador começou tarde (ver lib/cadeia.js).
 */
export default function Cadeia({ onVoltar, onLiberado }) {
  const [cadeia, setCadeia] = useState(() => lerCadeia());
  const [agora, setAgora] = useState(() => Date.now());
  const [jogando, setJogando] = useState(() => {
    const retomar = ensaioParaRetomar();
    return retomar || null;
  });

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const atual = faseAtual(cadeia);
  const fim = completa(cadeia);
  const Comp = jogando ? ENSAIOS[jogando] : null;
  const fase = jogando ? FASES[jogando - 1] : null;

  const jogandoRef = useRef(jogando);
  jogandoRef.current = jogando;

  const vencer = useCallback((extra) => {
    const n = jogandoRef.current;
    if (!n) return;
    const novo = concluir(n, Date.now(), extra || {});
    setCadeia(novo);
    setJogando(null);
  }, []);

  return (
    <div className="view view--cadeia">
      <div className="cadeia">
        <header className="cadeia__head">
          <div className="cadeia__topo">
            <button type="button" className="cadeia__voltar" onClick={onVoltar}>
              ← voltar ao terminal
            </button>
            <span className="label">acesso antecipado</span>
          </div>
          <h1 className="cadeia__title">Cadeia</h1>
          <p className="sec__intro">
            Oito ensaios antes da janela. O primeiro já está aberto; cada um libera o
            seguinte na hora. Nenhum deles entrega a chave — a chave não
            está aqui.
          </p>
          <div className="cadeia__meta">
            <span className="label">ensaios</span>
            <b className="mono">{cadeia.feitos.length} / {TOTAL}</b>
            {cadeia.usuario ? (
              <span className="cadeia__user">
                identificador recuperado: <b className="mono">{cadeia.usuario}</b>
              </span>
            ) : null}
          </div>
        </header>

        <div className="cadeia__corpo">
          <ol className="cadeia__trilha">
            {FASES.map((f) => {
              const feito = cadeia.feitos.includes(f.n);
              const aberta = liberada(cadeia, f.n, agora);
              const proxima = f.n === atual;
              const restante = proxima ? restanteMs(cadeia, agora) : 0;
              return (
                <li key={f.n} className="cadeia__item" data-feito={feito} data-aberta={aberta} data-atual={jogando === f.n}>
                  <button
                    type="button"
                    className="cadeia__btn"
                    disabled={!aberta || feito}
                    onClick={() => { setJogando(f.n); abrirEnsaio(f.n); }}
                  >
                    <span className="cadeia__n mono">{String(f.n).padStart(2, "0")}</span>
                    <span className="cadeia__nome">
                      <b>{f.nome}</b>
                      <i>{f.cod} · {f.func}</i>
                    </span>
                    <span className="cadeia__est">
                      {feito ? "feito" : aberta ? "aberto" : proxima ? hhmmss(restante) : "lacrado"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="cadeia__palco">
            {fim ? (
              <div className="transmissao">
                <span className="transmissao__tag">CADEIA COMPLETA</span>
                <p>Acesso antecipado concedido. O terminal não espera mais a janela.</p>
                <button className="btn" type="button" onClick={onLiberado}>Abrir terminal</button>
              </div>
            ) : Comp ? (
              <Comp fase={fase} onWin={vencer} />
            ) : (
              <div className="cadeia__espera">
                <span className="label">próximo ensaio</span>
                <b className="mono">
                  {restanteMs(cadeia, agora) > 0 ? hhmmss(restanteMs(cadeia, agora)) : "SEM ESPERA"}
                </b>
                <p>
                  Ensaios 1 a 5 têm portão de três horas. Do sexto em diante, o
                  seguinte abre na hora.
                </p>
                <button
                  className="btn btn--ghost"
                  type="button"
                  disabled={!liberada(cadeia, atual, agora)}
                  onClick={() => { setJogando(atual); abrirEnsaio(atual); }}
                >
                  {liberada(cadeia, atual, agora) ? `Abrir ${FASES[atual - 1]?.nome}` : "aguardando portão"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
