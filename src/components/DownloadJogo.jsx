const URL =
  import.meta.env.VITE_JOGO_DOWNLOAD_URL ||
  "https://github.com/suikkj/DreamMazeCarlito/releases/download/v1.4/DreamMaze_Setup.exe";
const LABEL = import.meta.env.VITE_JOGO_DOWNLOAD_LABEL || "Baixar o instalador";

/**
 * Link de download do jogo. A URL pode vir do ambiente (VITE_JOGO_DOWNLOAD_URL);
 * sem ela, usamos o instalador publicado no release público do DreamMaze.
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
          Instalador v1.4 para Windows 10/11, 64 bits · 301 MB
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
