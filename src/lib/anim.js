/**
 * Utilidades de animação do terminal.
 *
 * Regra do projeto: movimento serve à leitura, não decora. Tudo respeita
 * `prefers-reduced-motion`, tudo roda em transform/opacity, e nenhum efeito
 * bloqueia clique.
 */

export const reduzirMovimento = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Scramble: o texto chega "decifrando" — os caracteres finais vão congelando
 * da esquerda para a direita. É o efeito de terminal que o site usa no
 * percentual do boot e nos números da telemetria.
 */
export function scramble(el, final, opcoes = {}) {
  if (!el) return () => {};
  const { duracao = 900, glifos = "0123456789█▓▒░#@%&/\\|", atraso = 0 } = opcoes;
  const alvo = String(final);
  const inicio = performance.now() + atraso;
  const sorteio = () => glifos[(Math.random() * glifos.length) | 0];
  let raf = 0;

  if (reduzirMovimento()) {
    el.textContent = alvo;
    return () => {};
  }

  const passo = (agora) => {
    const t = Math.min(1, Math.max(0, (agora - inicio) / duracao));
    if (t <= 0) {
      raf = requestAnimationFrame(passo);
      return;
    }
    const travadas = Math.floor(t * alvo.length);
    let saida = "";
    for (let i = 0; i < alvo.length; i += 1) {
      const c = alvo[i];
      if (i < travadas || c === " " || c === "." || c === "%") saida += c;
      else saida += sorteio();
    }
    el.textContent = saida;
    if (t < 1) raf = requestAnimationFrame(passo);
    else el.textContent = alvo;
  };

  raf = requestAnimationFrame(passo);
  return () => cancelAnimationFrame(raf);
}

/** Transição de tela nativa quando o navegador suporta; senão, executa direto. */
export function trocarTela(fn) {
  if (typeof document === "undefined" || !document.startViewTransition || reduzirMovimento()) {
    fn();
    return;
  }
  document.startViewTransition(fn);
}

/** Pulso de "glitch" no shader de fundo. Usado em erro de chave e em selo rompido. */
export function glitch(intensidade = 1) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ram:glitch", { detail: { intensidade } }));
}
