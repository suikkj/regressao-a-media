/**
 * DISCO DE VINIL — as duas faixas do RAM-004.
 *
 * Só o áudio: o recado está no espectro e o jogador precisa gerar o
 * espectrograma. Nenhuma imagem pronta — o zoom do espectro entregava a resposta.
 */
export default function Disco({ a }) {
  return (
    <div className="disco artifact">
      <div className="artifact__bar">
        <span className="label">{a.label}</span>
        <span className="artifact__hint">duas faixas · áudio</span>
      </div>

      {a.tracks.map((t, i) => (
        <section className="disco__faixa" key={t.name}>
          <header className="disco__head">
            <span className="disco__n">{String(i + 1).padStart(2, "0")}</span>
            <h4 className="disco__nome">{t.name}</h4>
            <span className="disco__meta">{t.meta}</span>
          </header>

          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio className="artifact__audio" controls preload="metadata" src={t.src}>
            Seu navegador não toca áudio.
          </audio>

          <a className="disco__down" href={t.src} download>
            baixar faixa
          </a>
        </section>
      ))}
    </div>
  );
}
