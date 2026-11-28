import { useEffect, useState } from "react";
import { now } from "../lib/time.js";

/**
 * Relógio de tick único. O valor exibido é sempre derivado de now(), nunca
 * incrementado — um setInterval atrasado não faz o contador atrasar junto.
 */
export default function useNow(intervalMs = 500) {
  const [t, setT] = useState(() => now());

  useEffect(() => {
    setT(now());
    const id = setInterval(() => setT(now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return t;
}
