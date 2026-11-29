import { useEffect, useMemo, useState } from "react";
import { Moldura, ok, useVitoria } from "./comuns.jsx";

/**
 * VERIFICAÇÃO · CRC
 *
 * Quatro bytes chegaram com um bit corrompido. O CRC-8 (polinômio 0x07) do
 * pacote original é conhecido; o do pacote recebido não fecha. O jogador
 * liga/desliga bits até o checksum bater — o pacote está íntegro quando os
 * dois valores coincidem.
 */

const ORIGINAL = [0x4f, 0x2a, 0x91, 0x0c];
const RECEBIDO = [0x4f, 0x2a, 0x99, 0x0c];

function crc8(bytes) {
  let crc = 0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = crc & 0x80 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

const ALVO = crc8(ORIGINAL);
const hex = (n) => n.toString(16).padStart(2, "0").toUpperCase();

const DICA =
  "Um bit foi corrompido no transporte. O CRC-8 esperado está no painel; o " +
  "recebido não fecha. Ligue e desligue bits até os dois valores coincidirem.";

export default function CRC({ fase, onWin }) {
  const [bytes, setBytes] = useState(RECEBIDO);
  const venceu = useVitoria(onWin);

  const atual = useMemo(() => crc8(bytes), [bytes]);
  const fecha = atual === ALVO;

  useEffect(() => {
    if (fecha) venceu();
  }, [fecha, venceu]);

  function alternarBit(indiceByte, bit) {
    setBytes((antes) => {
      const novo = [...antes];
      novo[indiceByte] = (novo[indiceByte] ^ (1 << bit)) & 0xff;
      return novo;
    });
  }

  return (
    <Moldura fase={fase} dica={DICA}>
      <div className="vf vf--crc">
        <div className="vf__crc-topo">
          <span>
            CRC-8 esperado <b className="mono">{hex(ALVO)}</b>
          </span>
          <span data-ok={fecha ? "1" : "0"}>
            CRC-8 recebido <b className="mono">{hex(atual)}</b>
          </span>
        </div>

        <div className="vf__bytes">
          {bytes.map((byte, indice) => (
            <div className="vf__byte" key={indice}>
              <span className="vf__byte-num mono">{hex(byte)}</span>
              <div className="vf__bits" role="group" aria-label={`byte ${indice + 1}`}>
                {Array.from({ length: 8 }, (_, i) => 7 - i).map((bit) => {
                  const ligado = (byte >> bit) & 1;
                  return (
                    <button
                      key={bit}
                      type="button"
                      className="vf__bit mono"
                      data-on={ligado ? "1" : "0"}
                      onClick={() => alternarBit(indice, bit)}
                      aria-label={`byte ${indice + 1}, bit ${bit}: ${ligado}`}
                    >
                      {ligado}
                    </button>
                  );
                })}
              </div>
              <span className="vf__byte-rotulo">byte {indice + 1}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="vf__rodape">
        <span>
          pacote <b>{fecha ? "íntegro" : "corrompido"}</b>
        </span>
        <span className="inst__nota">
          clique nos bits para corrigir o pacote recebido
        </span>
        <button
          className="btn btn--ghost btn--mini"
          type="button"
          onClick={() => setBytes(RECEBIDO)}
        >
          restaurar recebido
        </button>
      </div>

      {fecha ? ok("CRC confere — pacote íntegro") : null}
    </Moldura>
  );
}
