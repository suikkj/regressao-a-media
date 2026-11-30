/** Formata segundos como m:ss.d — curto para os áudios do arquivo. */
export function formatarTempo(segundos) {
  const total = Math.max(0, Number(segundos) || 0);
  const minutos = Math.floor(total / 60);
  const resto = total - minutos * 60;
  return `${minutos}:${resto.toFixed(1).padStart(4, "0")}`;
}

export default formatarTempo;
