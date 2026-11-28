import { DOSSIE_BY_ID } from "../content/dossies.js";

function Bloco({ bloco }) {
  switch (bloco.t) {
    case "h":
      return <h3 className="doc__h">{bloco.v}</h3>;
    case "p":
      return <p className="doc__p">{bloco.v}</p>;
    case "pre":
      // Array e string são aceitos: o array é unido por quebra de linha.
      // Sem o join, o React concatena os itens e o bloco perde a formatação.
      return (
        <pre className="doc__pre">
          {Array.isArray(bloco.v) ? bloco.v.join("\n") : bloco.v}
        </pre>
      );
    case "quote":
      return <blockquote className="doc__quote">{bloco.v}</blockquote>;
    case "sign":
      return <p className="doc__sign">{bloco.v}</p>;
    case "list":
      return (
        <ul className="doc__list">
          {bloco.v.map((item) => (
            <li key={item.slice(0, 20)}>{item}</li>
          ))}
        </ul>
      );
    case "kv":
      return (
        <dl className="doc__kv">
          {bloco.v.map(([k, v]) => (
            <div className="doc__kvrow" key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      );
    default:
      return null;
  }
}

export default function DossieView({ id, onVoltar }) {
  const dossie = DOSSIE_BY_ID[id];
  if (!dossie) return null;

  return (
    <article className="doc">
      <button type="button" className="linkback" onClick={onVoltar}>
        ← voltar
      </button>

      <header className="doc__head">
        <div className="doc__stamp">
          <span className="label">{dossie.code}</span>
          <span className="doc__restrict">acesso restrito</span>
        </div>
        <h2 className="doc__title">{dossie.title}</h2>
        <p className="doc__sub">{dossie.subtitle}</p>
      </header>

      <div className="doc__body">
        {dossie.body.map((bloco, i) => (
          <Bloco key={`${dossie.id}-${i}`} bloco={bloco} />
        ))}
      </div>
    </article>
  );
}
