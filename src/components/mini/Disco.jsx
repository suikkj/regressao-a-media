/**
 * DISCO DE VINIL — as duas faixas do RAM-004.
 *
 * Cada faixa tem o player e o espectrograma. O recado está no espectro, não na
 * letra; o zoom do trecho existe para o jogador conseguir ler a frase.
 */
export default function Disco({ a }) {
  return (
    <div className="disco artifact">
      <div className="artifact__bar">
        <span className="label">{a.label}</span>
        <span className="artifact__hint">duas faixas · espectrograma</span>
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

          <div className="disco__specs">
            <figure className="disco__spec">
              <img src={t.spec} alt={t.alt} loading="lazy" />
              <figcaption>espectrograma da faixa inteira</figcaption>
            </figure>
            {t.zoom ? (
              <figure className="disco__spec disco__spec--zoom">
                <img
                  src={t.zoom}
                  alt={`detalhe do espectrograma de ${t.name}`}
                  loading="lazy"
                />
                <figcaption>detalhe do trecho do recado</figcaption>
              </figure>
            ) : null}
          </div>
        </section>
      ))}
    </div>
  );
}
