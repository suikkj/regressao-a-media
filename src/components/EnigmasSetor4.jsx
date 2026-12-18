import { useId, useState } from "react";
import { EOS } from "../content/eo.js";
import {
  conferirEoItem,
  lerEoResolvidos,
  lerEoRespostas,
  salvarEoResolvidos,
  salvarEoRespostas,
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
  const [respostas, setRespostas] = useState(() => lerEoRespostas());
  const [selados, setSelados] = useState(() => lerEoResolvidos());
  const [erro, setErro] = useState({});
  const [enviando, setEnviando] = useState({});

  const completo = EOS.every((eo) => selados.has(eo.id));

  async function conferir(evento, eo) {
    evento.preventDefault();
    if (selados.has(eo.id) || enviando[eo.id]) return;
    setEnviando((atual) => ({ ...atual, [eo.id]: true }));
    setErro((atual) => ({ ...atual, [eo.id]: "" }));
    const valor = respostas[eo.id] ?? "";
    const ok = await conferirEoItem(eo.id, valor);
    setEnviando((atual) => ({ ...atual, [eo.id]: false }));
    if (!ok) {
      setErro((atual) => ({ ...atual, [eo.id]: "Selo recusado." }));
      return;
    }
    const novos = new Set(selados);
    novos.add(eo.id);
    salvarEoResolvidos(novos);
    const mapa = { ...respostas, [eo.id]: valor.trim() };
    salvarEoRespostas(mapa);
    setRespostas(mapa);
    setSelados(novos);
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
          jogue as fitas e volte com as seis conclusões. Cada selo confirmado
          fica fechado: resposta certa não se muda.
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
      ) : null}

      <div className="eo__grid">
        {EOS.map((eo) => {
          const selado = selados.has(eo.id);
          return (
            <article className="eo__card" key={eo.id} data-selado={selado ? "1" : "0"}>
              <header className="eo__cardHead">
                <span className="label">{eo.id}</span>
                <h3>{eo.pergunta}</h3>
              </header>
              <Artefato artefato={eo.artefato} />
              <form
                className="eo__campo"
                onSubmit={(evento) => conferir(evento, eo)}
                autoComplete="off"
              >
                <label className="label" htmlFor={`${id}-${eo.id}`}>
                  {eo.campo}
                </label>
                <div className="eo__linha">
                  <input
                    id={`${id}-${eo.id}`}
                    name={eo.id}
                    type="text"
                    value={respostas[eo.id] ?? ""}
                    disabled={selado}
                    readOnly={selado}
                    onChange={(evento) => {
                      if (selado) return;
                      setRespostas((atual) => ({
                        ...atual,
                        [eo.id]: evento.target.value,
                      }));
                      if (erro[eo.id]) {
                        setErro((atual) => ({ ...atual, [eo.id]: "" }));
                      }
                    }}
                    spellCheck={false}
                    autoComplete="off"
                  />
                  {selado ? (
                    <span className="eo__selo" role="status">
                      ✓ selado
                    </span>
                  ) : (
                    <button className="btn eo__btn" type="submit" disabled={!!enviando[eo.id]}>
                      {enviando[eo.id] ? "conferindo…" : "conferir"}
                    </button>
                  )}
                </div>
                {erro[eo.id] ? (
                  <p className="msg msg--deny" role="alert">
                    {erro[eo.id]}
                  </p>
                ) : null}
              </form>
            </article>
          );
        })}
      </div>
    </section>
  );
}
