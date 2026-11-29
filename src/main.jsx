import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { aplicarReset } from "./lib/reset.js";
import "./styles/global.css";
import "./styles/instrumentos.css";
import "./styles/cadeia.css";
import "./styles/verificacoes.css";

// Antes de qualquer componente ler localStorage: se a epoch mudou, apaga o
// progresso antigo, o cache e a sessão. Ver src/lib/reset.js.
aplicarReset();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
