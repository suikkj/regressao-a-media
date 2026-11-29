import { useEffect, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · CABO CRUZADO
 *
 * Um cabo de rede cruzado troca os pares de transmissão e recepção: o TX de um
 * lado chega no RX do outro, e vice-versa. A polaridade (+/−) não se cruza.
 * O jogador liga quatro pinos da esquerda nos quatro da direita; cada ligação
 * errada fica vermelha e pode ser refeita.
 */

const ESQUERDA = ["TX+", "TX−", "RX+", "RX−"];
const DIREITA = ["RX−", "TX+", "RX+", "TX−"];
const MAPA = [2, 0, 1, 3]; // esquerda[i] -> direita[MAPA[i]]

const DICA =
  "TX vai para RX; RX vai para TX. A polaridade (+/−) não se cruza. " +
  "Clique um pino da esquerda e depois o pino correspondente da direita.";

export default function CaboCruzado({ fase, onWin }) {
  const [links, setLinks] = useState(() => Array(4).fill(null));
  const [sel, setSel] = useState(null);
  const venceu = useVitoria(onWin);

  const certos = links.filter((v, i) => v === MAPA[i]).length;
  const errados = links.filter((v, i) => v !== null && v !== MAPA[i]).length;

  useEffect(() => {
    if (links.every((v, i) => v === MAPA[i])) venceu();
  }, [links, venceu]);

  function escolherEsquerda(i) {
    setSel((atual) => (atual === i ? null : i));
  }

  function escolherDireita(dir) {
    if (sel === null) {
      // Sem pino selecionado, clicar num conector ocupado o desconecta.
      setLinks((antes) => antes.map((v) => (v === dir ? null : v)));
      return;
    }
    setLinks((antes) => {
      const novo = [...antes];
      for (let i = 0; i < novo.length; i += 1) {
        if (novo[i] === dir) novo[i] = null;
      }
      novo[sel] = dir;
      return novo;
    });
    setSel(null);
  }

  function limpar() {
    setLinks(Array(4).fill(null));
    setSel(null);
  }

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--cabo">
        <div className="vf__col">
          <span className="label">lado a · sinais</span>
          {ESQUERDA.map((nome, i) => (
            <button
              key={nome}
              type="button"
              className="vf__pin"
              data-sel={sel === i ? "1" : "0"}
              data-ok={links[i] !== null && links[i] === MAPA[i] ? "1" : "0"}
              data-erro={links[i] !== null && links[i] !== MAPA[i] ? "1" : "0"}
              onClick={() => escolherEsquerda(i)}
            >
              <b>{nome}</b>
              <i>{links[i] === null ? "—" : DIREITA[links[i]]}</i>
            </button>
          ))}
        </div>

        <div className="vf__fios" aria-hidden="true">
          {links.map((dir, i) => (
            <span
              key={i}
              className="vf__fio"
              data-ligado={dir !== null ? "1" : "0"}
              data-ok={dir === MAPA[i] ? "1" : "0"}
            />
          ))}
        </div>

        <div className="vf__col">
          <span className="label">lado b · sinais</span>
          {DIREITA.map((nome, i) => {
            const ocupado = links.includes(i);
            return (
              <button
                key={nome}
                type="button"
                className="vf__pin vf__pin--dir"
                data-ocupado={ocupado ? "1" : "0"}
                onClick={() => escolherDireita(i)}
              >
                <b>{nome}</b>
                <i>{ocupado ? "conectado" : "livre"}</i>
              </button>
            );
          })}
        </div>
      </div>

      <div className="vf__rodape">
        <span>
          corretos <b>{certos}/4</b>
        </span>
        {errados > 0 ? (
          <span className="vf__alerta">curto em {errados} fio(s)</span>
        ) : (
          <span className="inst__nota">selecione um pino à esquerda e um à direita</span>
        )}
        <button className="btn btn--ghost btn--mini" type="button" onClick={limpar}>
          desfazer tudo
        </button>
      </div>

      {errados > 0 ? (
        <p className="inst__erro">
          cruzamento errado — {errados} fio(s) em curto. Refaça os fios vermelhos.
        </p>
      ) : null}

      {certos === 4 ? ok("cabo cruzado — TX e RX falam entre si") : null}
    </Moldura>
  );
}
