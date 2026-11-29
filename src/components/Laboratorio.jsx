import { useState } from "react";
import { VERIFICACOES } from "./mini/verificacoes/index.js";
import "../styles/laboratorio.css";

/**
 * Laboratório local das verificações de pista.
 *
 * Existe só no servidor de desenvolvimento (`npm run dev`) e só é montado com
 * `?lab=1`. Cada card é uma instância independente da mesma prova que aparece
 * no modal de pista; vencer aqui não grava progresso, não abre pista e não
 * altera o arquivo. Serve para testar layout, estados e a vitória das oito
 * provas sem depender do login ou de um pacote específico.
 */
export default function Laboratorio() {
  const [rodada, setRodada] = useState(0);
  const [feitas, setFeitas] = useState(() => new Set());
  const [ultima, setUltima] = useState(null);

  function vencer(nome) {
    setFeitas((antes) => {
      const proximo = new Set(antes);
      proximo.add(nome);
      return proximo;
    });
    setUltima(nome);
  }

  function reiniciar() {
    setRodada((n) => n + 1);
    setFeitas(new Set());
    setUltima(null);
  }

  return (
    <main className="lab">
      <header className="lab__head">
        <p className="lab__eyebrow">PROJETO RAM · AMBIENTE LOCAL</p>
        <h1 className="lab__title">Laboratório de verificações</h1>
        <p className="lab__intro">
          As oito provas que liberam pistas. Cada card é uma instância isolada:
          vencer aqui não grava progresso, não abre pista e não toca no arquivo.
        </p>
        <div className="lab__acoes">
          <span className="lab__contador" aria-live="polite">
            {feitas.size}/8 concluídas
          </span>
          <button className="btn btn--ghost btn--mini" type="button" onClick={reiniciar}>
            reiniciar provas
          </button>
          <a className="lab__voltar" href="/">
            voltar ao arquivo
          </a>
        </div>
        {ultima ? (
          <p className="lab__ultima" aria-live="polite">
            última vitória: <b>{ultima}</b>
          </p>
        ) : null}
      </header>

      <section className="lab__grade" aria-label="Provas disponíveis">
        {VERIFICACOES.map((v, i) => {
          const Comp = v.Comp;
          const fase = {
            cod: `LAB-0${i + 1}`,
            func: v.func,
            nome: v.nome,
          };
          const vencida = feitas.has(v.nome);
          return (
            <article className="lab__card" key={`${rodada}-${v.nome}`}>
              <div className="lab__card-topo">
                <span className="lab__num">0{i + 1}</span>
                <span className="lab__estado" data-ok={vencida ? "1" : "0"}>
                  {vencida ? "VENCIDA" : "ABERTA"}
                </span>
              </div>
              <Comp fase={fase} onWin={() => vencer(v.nome)} />
            </article>
          );
        })}
      </section>

      <footer className="lab__pe">
        <p>
          As provas são curtas de propósito: a pista é o prêmio, não a prova.
          Use este laboratório para conferir os oito jogos antes de publicar.
        </p>
      </footer>
    </main>
  );
}
