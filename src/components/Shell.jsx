import { clockBRT, dateBRT } from "../lib/time.js";
import useNow from "../hooks/useNow.js";
import { PROJECT } from "../content/ram.js";

function Clock() {
  const t = useNow(1000);
  return (
    <span className="bottombar__clock mono">
      {dateBRT(t)} · {clockBRT(t)} BRT
    </span>
  );
}

export default function Shell({ children }) {
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__brand">
          <span className="topbar__mark" aria-hidden="true" />
          <span>T.U.R.</span>
          <span className="topbar__sep" aria-hidden="true">
            /
          </span>
          <span className="topbar__org">Diretoria de continuidade</span>
        </div>
        <div className="topbar__right">
          <span className="statusline">
            <span className="dot" aria-hidden="true" />
            Nó {PROJECT.node}
          </span>
          <span className="topbar__class">{PROJECT.classification}</span>
        </div>
      </header>

      <main className="stage">{children}</main>

      <footer className="bottombar">
        <div>
          {PROJECT.code} · setores 3/6 · índice parcial
        </div>
        <div className="bottombar__right">
          <span className="statusline">
            <span className="dot" aria-hidden="true" />
            Canal seguro
          </span>
          <Clock />
        </div>
      </footer>
    </div>
  );
}
