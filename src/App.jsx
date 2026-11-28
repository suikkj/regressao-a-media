import { useCallback, useState } from "react";
import Shell from "./components/Shell.jsx";
import BootScreen from "./components/BootScreen.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import HubScreen from "./components/HubScreen.jsx";
import { endSession, readSession, startSession } from "./lib/auth.js";
import { isOpen, now } from "./lib/time.js";

export default function App() {
  const [state, setState] = useState(() => {
    const session = readSession();
    if (session) return { view: "hub", session };
    return { view: isOpen(now()) ? "login" : "boot", session: null };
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

  const handleLogout = useCallback(() => {
    endSession();
    setState({
      view: isOpen(now()) ? "login" : "boot",
      session: null,
    });
  }, []);

  return (
    <Shell>
      {state.view === "boot" && <BootScreen onUnlocked={handleUnlocked} />}
      {state.view === "login" && (
        <LoginScreen onAuthenticated={handleAuthenticated} />
      )}
      {state.view === "hub" && (
        <HubScreen session={state.session} onLogout={handleLogout} />
      )}
    </Shell>
  );
}
