import { RELATORIO } from "../content/relatorio.js";
import {
  capituloLiberado,
  capitulosLiberados,
} from "../lib/relatorio.js";

function Tabela({ bloco }) {
  return (
    <div className="relatorio__tabela">
      <table>
        <thead>
          <tr>
            {bloco.head.map((celula) => (
              <th key={celula} scope="col">
                {celula}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bloco.rows.map((linha, i) => (
            <tr key={i}>
              {linha.map((celula, j) => (
                <td key={j}>{celula}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bloco({ bloco }) {
  switch (bloco.t) {
    case "lead":
      return <p className="relatorio__lead">{bloco.v}</p>;
    case "p":
      return <p className="relatorio__p">{bloco.v}</p>;
    case "h":
      return <h3 className="relatorio__h">{bloco.v}</h3>;
    case "eq":
      return (
        <div className="relatorio__equacao" role="math" aria-label={bloco.v}>
          <span aria-hidden="true">{bloco.v}</span>
        </div>
      );
    case "table":
      return <Tabela bloco={bloco} />;
    case "list":
      return (
        <ul className="relatorio__lista">
          {bloco.v.map((item) => (
            <li key={item.slice(0, 28)}>{item}</li>
          ))}
        </ul>
      );
    case "quote":
      return <blockquote className="relatorio__citacao">{bloco.v}</blockquote>;
    case "note":
      return <aside className="relatorio__nota">{bloco.v}</aside>;
    default:
      return null;
  }
}

function setorCodigo(secao) {
  return String(secao.setor ?? 1).padStart(2, "0");
}

function Lacrado({ secao }) {
  return (
    <div
      className="relatorio__lacre"
      role="note"
      aria-label={`Capítulo ${secao.numero} lacrado`}
    >
      <span className="relatorio__lacreMarca">
        CAPÍTULO {secao.numero} / ACESSO RESTRITO
      </span>
      <p className="relatorio__lacreTexto">
        Para ler este capítulo, conclua os seis pacotes do Setor {setorCodigo(secao)}.
      </p>
      <span className="relatorio__lacreSetor">SETOR {setorCodigo(secao)}</span>
    </div>
  );
}

export default function Relatorio({ setoresConcluidos = [], tudoAberto = false }) {
  const liberados = capitulosLiberados(
    RELATORIO.secoes,
    setoresConcluidos,
    tudoAberto
  );
  const aberturaLiberada = capituloLiberado(
    RELATORIO.secoes[0],
    setoresConcluidos,
    tudoAberto
  );
  const ultimoLiberado = capituloLiberado(
    RELATORIO.secoes[RELATORIO.secoes.length - 1],
    setoresConcluidos,
    tudoAberto
  );

  return (
    <article className="relatorio">
      <header className="relatorio__capa">
        <div className="relatorio__carimbo">
          <span className="label">{RELATORIO.codigo}</span>
          <span className="relatorio__restrito">canal de voz ativo</span>
        </div>
        <div className="relatorio__folha">
          <span className="relatorio__numero">04</span>
          <span className="relatorio__linha" aria-hidden="true" />
          <span className="label">transcrição de voz</span>
        </div>
        <div className="relatorio__voz">
          <span className="relatorio__vozPonto" aria-hidden="true" />
          <span className="relatorio__vozNome">{RELATORIO.autor}</span>
          <span className="relatorio__vozCriador">criada por {RELATORIO.criador}</span>
          <span className="relatorio__vozEstado">canal aberto</span>
        </div>
        <h2 className="relatorio__titulo">{RELATORIO.titulo}</h2>
        <p className="relatorio__subtitulo">{RELATORIO.subtitulo}</p>
        <div className="relatorio__portao">
          <span className="label">capítulos liberados</span>
          <span className="mono">
            {liberados} / {RELATORIO.secoes.length}
          </span>
        </div>
        <div className="relatorio__ficha">
          {RELATORIO.ficha.map(([campo, valor]) => (
            <div className="relatorio__ficha linha" key={campo}>
              <span className="label">{campo}</span>
              <span>{valor}</span>
            </div>
          ))}
        </div>
      </header>

      <div className="relatorio__corpo">
        <nav className="relatorio__sumario" aria-label="Sumário do relatório">
          <span className="label">sumário</span>
          <ol>
            {RELATORIO.secoes.map((secao) => {
              const aberta = capituloLiberado(
                secao,
                setoresConcluidos,
                tudoAberto
              );
              return (
                <li key={secao.id}>
                  {aberta ? (
                    <a href={`#relatorio-${secao.id}`}>
                      <span className="relatorio__sumarioNumero">{secao.numero}</span>
                      <span>{secao.titulo}</span>
                    </a>
                  ) : (
                    <span className="relatorio__sumarioLacre" aria-disabled="true">
                      <span className="relatorio__sumarioNumero">{secao.numero}</span>
                      <span className="relatorio__sumarioLacreTexto">
                        <span>Lacrado</span>
                        <span className="relatorio__sumarioLacreSetor">
                          Setor {setorCodigo(secao)}
                        </span>
                      </span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <span className="relatorio__sumarioPe">
            {RELATORIO.edicao}
            <br />
            {liberados} de {RELATORIO.secoes.length} capítulos liberados
          </span>
        </nav>

        <div className="relatorio__texto">
          {aberturaLiberada && (
            <div className="relatorio__abertura">
              {RELATORIO.resumo.map((paragrafo) => (
                <p className="relatorio__resumo" key={paragrafo.slice(0, 32)}>
                  {paragrafo}
                </p>
              ))}
            </div>
          )}

          {RELATORIO.secoes.map((secao) => {
            const aberta = capituloLiberado(
              secao,
              setoresConcluidos,
              tudoAberto
            );
            return (
              <section
                className={
                  aberta
                    ? "relatorio__secao"
                    : "relatorio__secao relatorio__secao--lacrada"
                }
                id={`relatorio-${secao.id}`}
                key={secao.id}
              >
                <header className="relatorio__secaoHead">
                  <span className="relatorio__secaoNumero">{secao.numero}</span>
                  <h3 className="relatorio__secaoTitulo">
                    {aberta ? secao.titulo : "Capítulo lacrado"}
                  </h3>
                </header>
                <div className="relatorio__secaoCorpo">
                  {aberta
                    ? secao.blocos.map((bloco, i) => (
                        <Bloco bloco={bloco} key={`${secao.id}-${i}`} />
                      ))
                    : <Lacrado secao={secao} />}
                </div>
              </section>
            );
          })}

          {ultimoLiberado && (
            <footer className="relatorio__fim">
              <span className="relatorio__fimMarca" aria-hidden="true">
                FIM DA TRANSCRIÇÃO
              </span>
              <p>
                Eu terminei. Se você chegou até aqui, o Índice já sabe que você leu.
                O resto é o Arquivo falando de si mesmo.
              </p>
              <p className="relatorio__assinatura">{RELATORIO.assinatura}</p>
              <span className="relatorio__fimInstancia">
                {RELATORIO.instancia}
                <br />
                criada por {RELATORIO.criador}
              </span>
            </footer>
          )}
        </div>
      </div>
    </article>
  );
}
