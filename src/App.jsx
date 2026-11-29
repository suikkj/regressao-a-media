import { useCallback, useState } from "react";
import Shell from "./components/Shell.jsx";
import Ambient from "./components/Ambient.jsx";
import BootScreen from "./components/BootScreen.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import Archive from "./components/Archive.jsx";
import Cadeia from "./components/Cadeia.jsx";
import { endSession, readSession, startSession } from "./lib/auth.js";
import { isOpen, now } from "./lib/time.js";
import { completa } from "./lib/cadeia.js";

function vistaInicial() {
  const session = readSession();
  if (session) return { view: "hub", session };

  const aberto = isOpen(now()) || completa();
  let lembrei = null;
  try {
    lembrei = sessionStorage.getItem("ram.view");
  } catch {
    /* modo privado */
  }

  // A cadeia do acesso forçado sobrevive ao F5 mesmo com a janela aberta.
  if (lembrei === "cadeia") {
    return { view: "cadeia", session: null, volta: aberto ? "login" : "boot" };
  }
  if (aberto) return { view: "login", session: null };
  return { view: "boot", session: null };
}

export default function App() {
  const [state, setState] = useState(vistaInicial);

  const handleUnlocked = useCallback(
    () =>
      setState((current) =>
        current.view === "boot" ? { view: "login", session: null } : current
      ),
    []
  );

  const handleAuthenticated = useCallback(() => {
    const session = startSession();
    setState({ view: "hub", session });
  }, []);

  // O acesso forçado entra sem credenciais: a cadeia inteira é a chave.
  const handleForcado = useCallback(() => {
    try {
      sessionStorage.removeItem("ram.view");
    } catch {
      /* modo privado */
    }
    const session = startSession({ forcado: true });
    setState({ view: "hub", session });
  }, []);

  const handleCadeia = useCallback(() => {
    try {
      sessionStorage.setItem("ram.view", "cadeia");
    } catch {
      /* modo privado */
    }
    setState((current) => ({
      view: "cadeia",
      session: null,
      volta: current.view === "login" ? "login" : "boot",
    }));
  }, []);

  const handleVoltarCadeia = useCallback(() => {
    try {
      sessionStorage.removeItem("ram.view");
    } catch {
      /* modo privado */
    }
    setState((current) => ({
      view: current.volta === "login" ? "login" : "boot",
      session: null,
    }));
  }, []);

  const handleLogout = useCallback(() => {
    endSession();
    setState({
      view: isOpen(now()) || completa() ? "login" : "boot",
      session: null,
    });
  }, []);

  return (
    <Shell>
      <Ambient />
      {state.view === "boot" && (
        <BootScreen onUnlocked={handleUnlocked} onCadeia={handleCadeia} />
      )}
      {state.view === "cadeia" && (
        <Cadeia onVoltar={handleVoltarCadeia} onLiberado={handleForcado} />
      )}
      {state.view === "login" && (
        <LoginScreen
          onAuthenticated={handleAuthenticated}
          onCadeia={handleCadeia}
          onForcado={handleForcado}
        />
      )}
      {state.view === "hub" && (
        <Archive session={state.session} onLogout={handleLogout} />
      )}
    </Shell>
  );
}
