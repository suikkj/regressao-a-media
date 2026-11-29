import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { aplicarReset } from "./lib/reset.js";
import { startSession } from "./lib/auth.js";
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
const inspecao =
  import.meta.env.VITE_TRAVA_SETORES === "1" ||
  import.meta.env.VITE_ABRE_SETORES === "1";
if (inspecao && new URLSearchParams(location.search).has("demo")) {
  startSession({ forcado: true });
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
