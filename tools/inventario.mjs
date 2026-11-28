import { PUZZLES, SECTORS } from "../src/content/puzzles.js";
import answers from "../_gabarito/answers.json" with { type: "json" };

const gab = answers.answers ?? answers;
const linhas = PUZZLES.map((p) => {
  const a = gab[p.id] ?? {};
  const resp = Array.isArray(a) ? a.join(" | ") : (a.answer ?? a.respostas ?? "");
  const kinds = (p.artifacts ?? []).map((x) => x.kind ?? x.tipo ?? "?").join(",");
  return {
    id: p.id, setor: p.sector, nivel: p.tier, titulo: p.title,
    artefatos: kinds || "—",
    campos: (p.fields ?? []).length,
    resposta: String(resp).slice(0, 70),
  };
});
console.log(JSON.stringify(linhas, null, 0));
console.log("\nSETORES:", SECTORS.map((s) => `${s.n}:${s.name}`).join(" · "));
