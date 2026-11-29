import { useMemo, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · FIREWALL
 *
 * Oito pacotes, uma política. O jogador marca o que deve ser bloqueado e
 * aplica a regra; o firewall aponta os pacotes fora da política. Não há
 * penalidade: errar mostra a linha e deixa corrigir.
 */

const POLITICA =
  "BLOQUEAR se a porta for 21, 22, 23, 25 ou 3389 — ou se a origem for 10.0.0.66. " +
  "PERMITIR todo o resto.";

const PACOTES = [
  { id: "PKT-01", src: "10.0.0.12", porta: 443, proto: "TCP", bloquear: false },
  { id: "PKT-02", src: "10.0.0.66", porta: 443, proto: "TCP", bloquear: true },
  { id: "PKT-03", src: "10.0.0.12", porta: 23, proto: "TCP", bloquear: true },
  { id: "PKT-04", src: "10.0.0.66", porta: 22, proto: "TCP", bloquear: true },
  { id: "PKT-05", src: "10.0.0.31", porta: 8080, proto: "UDP", bloquear: false },
  { id: "PKT-06", src: "10.0.0.31", porta: 3389, proto: "TCP", bloquear: true },
  { id: "PKT-07", src: "10.0.0.44", porta: 21, proto: "TCP", bloquear: true },
  { id: "PKT-08", src: "10.0.0.44", porta: 443, proto: "UDP", bloquear: false },
];

const DICA =
  "Leia a política antes de clicar. Um pacote pode ser bloqueado pela porta, " +
  "pela origem, ou pelos dois. Aplique para o firewall conferir.";

export default function Firewall({ fase, onWin }) {
  const [bloqueados, setBloqueados] = useState(() => new Set());
  const [erros, setErros] = useState([]);
  const [aplicado, setAplicado] = useState(false);
  const venceu = useVitoria(onWin);

  const errosSet = useMemo(() => new Set(erros), [erros]);

  function alternar(id) {
    setAplicado(false);
    setErros([]);
    setBloqueados((antes) => {
      const novo = new Set(antes);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  function aplicar() {
    const fora = PACOTES.filter(
      (p) => bloqueados.has(p.id) !== p.bloquear
    ).map((p) => p.id);
    setErros(fora);
    if (fora.length === 0) {
      setAplicado(true);
      venceu();
    } else {
      setAplicado(false);
    }
  }

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--firewall">
        <div className="vf__politica">
          <span className="label">política do perímetro</span>
          <p>{POLITICA}</p>
        </div>

        <div className="vf__pacotes">
          {PACOTES.map((p) => {
            const bloqueado = bloqueados.has(p.id);
            const errado = errosSet.has(p.id);
            return (
              <div
                key={p.id}
                className="vf__pacote"
                data-bloqueado={bloqueado ? "1" : "0"}
                data-erro={errado ? "1" : "0"}
              >
                <span className="vf__pacote-id mono">{p.id}</span>
                <span className="vf__pacote-campo" data-campo="origem">
                  <i>origem</i>
                  <b className="mono">{p.src}</b>
                </span>
                <span className="vf__pacote-campo" data-campo="porta">
                  <i>porta</i>
                  <b className="mono">{p.porta}</b>
                </span>
                <span className="vf__pacote-campo" data-campo="proto">
                  <i>proto</i>
                  <b className="mono">{p.proto}</b>
                </span>
                <button
                  type="button"
                  className="vf__veredito"
                  data-bloqueado={bloqueado ? "1" : "0"}
                  onClick={() => alternar(p.id)}
                  aria-pressed={bloqueado}
                >
                  {bloqueado ? "BLOQUEAR" : "PERMITIR"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="vf__rodape">
        <span>
          bloqueados <b>{bloqueados.size}</b>
        </span>
        <span className="inst__nota">clique no veredito para alternar</span>
        <button className="btn btn--mini" type="button" onClick={aplicar}>
          aplicar política
        </button>
      </div>

      {erros.length > 0 ? (
        <p className="inst__erro">
          {erros.length} pacote(s) fora da política: {erros.join(", ")}. Corrija e
          aplique de novo.
        </p>
      ) : null}

      {aplicado ? ok("perímetro fechado — pacotes dentro da política") : null}
    </Moldura>
  );
}
