const URL =
  import.meta.env.VITE_JOGO_DOWNLOAD_URL ||
  "https://github.com/suikkj/DreamMazeCarlito/releases/download/v1.5/DreamMaze_Setup.exe";
const URL_LINUX =
  import.meta.env.VITE_JOGO_DOWNLOAD_LINUX_URL ||
  "https://github.com/suikkj/DreamMazeCarlito/releases/download/v1.5/DreamMaze_Setup_Linux.sh";
const LABEL = import.meta.env.VITE_JOGO_DOWNLOAD_LABEL || "Baixar para Windows";
const LABEL_LINUX =
  import.meta.env.VITE_JOGO_DOWNLOAD_LINUX_LABEL || "Baixar para Linux";

/**
 * Links de download do jogo. As URLs podem vir do ambiente
 * (VITE_JOGO_DOWNLOAD_URL / VITE_JOGO_DOWNLOAD_LINUX_URL); sem elas, usamos os
 * instaladores publicados no release público do DreamMaze (Windows e Linux).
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
        <p className="download__meta">
          Instalador v1.5 para Windows 10/11, 64 bits · 299 MB
        </p>
        <p className="download__meta">
          Instalador v1.5 para Linux x86_64 (.sh) · 322 MB
        </p>
      </div>
      {URL ? (
        <div className="download__botoes">
          <a className="btn download__btn" href={URL} rel="noreferrer">
            {LABEL} →
          </a>
          {URL_LINUX ? (
            <a
              className="btn download__btn download__btn--linux"
              href={URL_LINUX}
              rel="noreferrer"
            >
              {LABEL_LINUX} →
            </a>
          ) : null}
        </div>
      ) : (
        <span className="download__pendente">
          download ainda não configurado
        </span>
      )}
    </section>
  );
}
