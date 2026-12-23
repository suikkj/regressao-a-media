import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { aplicarReset } from "./lib/reset.js";
import { startSession } from "./lib/auth.js";
import { salvarResolvidos } from "./lib/progress.js";
import { PUZZLES } from "./content/puzzles.js";
import "./styles/global.css";
import "./styles/instrumentos.css";
import "./styles/cadeia.css";
import "./styles/verificacoes.css";

// Antes de qualquer componente ler localStorage: se a epoch mudou, apaga o
// progresso antigo, o cache e a sessão. Ver src/lib/reset.js.
aplicarReset();

// Só nos builds de inspeção (`VITE_TRAVA_SETORES=1` ou `VITE_ABRE_SETORES=1`):
// `?demo=1` abre o arquivo autenticado para revisar o estado sem passar pelo
// login. No build normal, nenhuma das variáveis existe e o atalho não faz nada.
// No build aberto, `?demo=1&completo=1` marca todos os pacotes como resolvidos
// para revisar o pós-Setor 04 (download do jogo e selos EO) sem jogar tudo.
const inspecao =
  import.meta.env.VITE_TRAVA_SETORES === "1" ||
  import.meta.env.VITE_ABRE_SETORES === "1";
if (inspecao) {
  const params = new URLSearchParams(location.search);
  if (params.has("demo")) startSession({ forcado: true });
  if (params.has("completo") && import.meta.env.VITE_ABRE_SETORES === "1") {
    salvarResolvidos(new Set(PUZZLES.map((p) => p.id)));
  }
}

const raiz = createRoot(document.getElementById("root"));
const laboratorio =
  import.meta.env.DEV && new URLSearchParams(location.search).has("lab");

if (laboratorio) {
  import("./components/Laboratorio.jsx").then(({ default: Laboratorio }) => {
    raiz.render(
      <StrictMode>
        <Laboratorio />
      </StrictMode>
    );
  });
} else {
  raiz.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
