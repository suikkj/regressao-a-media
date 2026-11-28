import { PROJECT } from "../content/ram.js";

/**
 * Coluna de dossiê: marca, definição e ficha técnica.
 * Compartilhada entre a tela de boot e a de autenticação para o terminal
 * parecer o mesmo sistema em estados diferentes.
 */
export default function Dossier({ children }) {
  return (
    <section className="col col--aside">
      <div>
        <div className="eyebrow">
          <span className="label" style={{ color: "var(--ink-2)" }}>
            {PROJECT.code}
          </span>
          <span className="eyebrow__sep" aria-hidden="true" />
          <span className="label">{PROJECT.subtitle}</span>
        </div>

        <h1 className="wordmark">
          <span className="wordmark__line">{PROJECT.titleLines[0]}</span>
          <span className="wordmark__line wordmark__line--2">
            {PROJECT.titleLines[1]}
          </span>
        </h1>

        <p className="wordmark__gloss">
          <b>regressão à média</b> — o retorno de uma sequência ao seu valor
          esperado. Nada aqui mede o futuro. Mede o que insiste em voltar.
        </p>
      </div>

      <div>
        {children}

        <div className="metagrid">
          <div className="metagrid__cell">
            <span className="label">Operador</span>
            <span className="metagrid__val">{PROJECT.operator}</span>
          </div>
          <div className="metagrid__cell">
            <span className="label">Nó</span>
            <span className="metagrid__val">{PROJECT.node}</span>
          </div>
          <div className="metagrid__cell metagrid__cell--wide">
            <span className="label">Interlocutora</span>
            <span className="metagrid__val">
              {PROJECT.interlocutor}
              <i className="metagrid__sub">{PROJECT.interlocutorRole}</i>
            </span>
          </div>
          <div className="metagrid__cell metagrid__cell--wide">
            <span className="label">Órgão</span>
            <span className="metagrid__val">{PROJECT.org}</span>
          </div>
          <div className="metagrid__cell metagrid__cell--wide">
            <span className="label">Classificação</span>
            <span className="metagrid__val" style={{ color: "var(--oxide)" }}>
              {PROJECT.classification}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
