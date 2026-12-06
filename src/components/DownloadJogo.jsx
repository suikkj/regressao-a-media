const URL = import.meta.env.VITE_JOGO_DOWNLOAD_URL;
const LABEL = import.meta.env.VITE_JOGO_DOWNLOAD_LABEL || "Baixar o jogo";

/**
 * Link de download do jogo. O site não hospeda o build; a URL vem do ambiente
 * (GitHub Release, link privado etc.). Sem variável, mostramos um estado honesto
 * em vez de inventar um endereço.
 */
export default function DownloadJogo() {
  return (
    <section className="download" aria-labelledby="download-titulo">
      <div>
        <span className="label">registro externo / jogo</span>
        <h2 className="download__title" id="download-titulo">
          O jogo das fitas
        </h2>
        <p className="download__sub">
          O Arquivo de Carlito termina no terminal. O resto acontece no jogo.
        </p>
      </div>
      {URL ? (
        <a className="btn download__btn" href={URL} rel="noreferrer">
          {LABEL} →
        </a>
      ) : (
        <span className="download__pendente">
          download ainda não configurado
        </span>
      )}
    </section>
  );
}
