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

export default function App() {
  const [state, setState] = useState(() => {
    const session = readSession();
    if (session) return { view: "hub", session };
    return {
      view: isOpen(now()) || completa() ? "login" : "boot",
      session: null,
    };
  });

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

  const handleCadeia = useCallback(
    () => setState({ view: "cadeia", session: null }),
    []
  );

  const handleLiberado = useCallback(
    () => setState({ view: "login", session: null }),
    []
  );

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
        <Cadeia onVoltar={() => setState({ view: "boot", session: null })} onLiberado={handleLiberado} />
      )}
      {state.view === "login" && (
        <LoginScreen onAuthenticated={handleAuthenticated} />
      )}
      {state.view === "hub" && (
        <Archive session={state.session} onLogout={handleLogout} />
      )}
    </Shell>
  );
}
