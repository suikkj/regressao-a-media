import { useId, useState } from "react";
import { EOS } from "../content/eo.js";
import {
  conferirEo,
  lerEoResolvidos,
  salvarEoResolvidos,
} from "../lib/eo.js";

function Artefato({ artefato }) {
  if (artefato.tipo === "audio") {
    return (
      <div className="eo__artefato eo__artefato--audio">
        <div className="eo__artefatoBar">
          <span className="label">{artefato.name}</span>
          <a href={artefato.src} download>
            baixar
          </a>
        </div>
        <audio controls preload="metadata" src={artefato.src}>
          Seu navegador não reproduz este áudio.
        </audio>
      </div>
    );
  }

  if (artefato.tipo === "imagem") {
    return (
      <figure className="eo__artefato eo__artefato--imagem">
        <a href={artefato.src} target="_blank" rel="noreferrer">
          <img src={artefato.src} alt={artefato.name} loading="lazy" />
        </a>
        <figcaption>
          <span className="label">{artefato.name}</span>
          <a href={artefato.src} download>
            baixar
          </a>
        </figcaption>
      </figure>
    );
  }

  return (
    <div className="eo__artefato eo__artefato--texto">
      <span className="label">{artefato.label}</span>
      <pre>{artefato.value}</pre>
      <p>{artefato.hint}</p>
    </div>
  );
}

export default function EnigmasSetor4({ onResolvido }) {
  const id = useId();
  const [respostas, setRespostas] = useState({});
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [completo, setCompleto] = useState(() => lerEoResolvidos().size === EOS.length);

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErro("");
    const resultado = await conferirEo(respostas);
    setEnviando(false);
    if (!resultado.ok) {
      setErro("Selo recusado.");
      return;
    }
    const novos = new Set(lerEoResolvidos());
    EOS.forEach((eo) => novos.add(eo.id));
    salvarEoResolvidos(novos);
    setCompleto(true);
    onResolvido?.(novos);
  }

  return (
    <section className="eo" aria-labelledby={`${id}-titulo`}>
      <header className="eo__head">
        <span className="label">pós setor 04 / enigmas cruzados</span>
        <h2 className="eo__title" id={`${id}-titulo`}>
          Os seis selos EO
        </h2>
        <p className="eo__sub">
          O Arquivo termina aqui; o jogo começa do outro lado. Leia os artefatos,
          jogue as fitas e volte com as seis conclusões. O site só confere o
          conjunto fechado.
        </p>
      </header>

      {completo ? (
        <div className="eo__completo" role="status">
          <span className="label">seis de seis</span>
          <p>Os seis selos EO foram reconhecidos.</p>
          <ul>
            {EOS.map((eo) => (
              <li key={eo.id}>
                <b>{eo.id}</b>
                <span>reconhecido</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <form className="eo__form" onSubmit={enviar} autoComplete="off">
          <div className="eo__grid">
            {EOS.map((eo) => (
              <article className="eo__card" key={eo.id}>
                <header className="eo__cardHead">
                  <span className="label">{eo.id}</span>
                  <h3>{eo.pergunta}</h3>
                </header>
                <Artefato artefato={eo.artefato} />
                <label className="eo__campo" htmlFor={`${id}-${eo.id}`}>
                  <span className="label">{eo.campo}</span>
                  <input
                    id={`${id}-${eo.id}`}
                    name={eo.id}
                    type="text"
                    value={respostas[eo.id] ?? ""}
                    onChange={(evento) => {
                      setRespostas((atual) => ({
                        ...atual,
                        [eo.id]: evento.target.value,
                      }));
                      if (erro) setErro("");
                    }}
                    spellCheck={false}
                    autoComplete="off"
                  />
                </label>
              </article>
            ))}
          </div>

          <div className="eo__acoes">
            <button className="btn" type="submit" disabled={enviando}>
              {enviando ? "conferindo…" : "conferir os seis"}
            </button>
            {erro ? (
              <p className="msg msg--deny" role="alert">
                {erro}
              </p>
            ) : null}
          </div>
        </form>
      )}
    </section>
  );
}
