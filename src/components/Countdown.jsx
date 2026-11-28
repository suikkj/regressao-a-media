import { Fragment } from "react";
import { pad, splitRemaining } from "../lib/time.js";

export default function Countdown({ ms, label }) {
  const { days, hours, minutes, seconds } = splitRemaining(ms);
  const cells = [];

  if (days > 0) cells.push({ n: String(days), l: days === 1 ? "dia" : "dias" });
  cells.push(
    { n: pad(hours), l: "hr" },
    { n: pad(minutes), l: "min" },
    { n: pad(seconds), l: "seg" }
  );

  return (
    <div className="cd" role="timer" aria-label={label}>
      {cells.map((cell, i) => (
        <Fragment key={`${cell.l}-${i}`}>
          {i > 0 && (
            <span className="cd__sep" aria-hidden="true">
              :
            </span>
          )}
          <span className="cd__cell">
            <span className="cd__num mono">{cell.n}</span>
            <span className="cd__lbl">{cell.l}</span>
          </span>
        </Fragment>
      ))}
    </div>
  );
}
