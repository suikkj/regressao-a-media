import { useMemo, useState } from "react";
import {
  atbash,
  cesarTodos,
  deA1Z26,
  deBacon,
  deBase64,
  deBinario,
  deBrainfuck,
  deHex,
  deMorse,
  iniciaisDeLinhas,
  paraBase64,
  paraHex,
  rot13,
  vigenere,
} from "../lib/decoders.js";

const TIPOS = [
  { id: "hex", nome: "Hexcode", dica: "hex ↔ texto" },
  { id: "b64", nome: "Base64", dica: "texto comum vestido de texto" },
  { id: "bin", nome: "Binário", dica: "grupos de 8 bits" },
  { id: "cesar", nome: "César", dica: "deslocamento fixo — mostra os 25" },
  { id: "atbash", nome: "Atbash", dica: "alfabeto espelhado" },
  { id: "rot13", nome: "ROT13", dica: "meio alfabeto" },
  { id: "morse", nome: "Morse", dica: "pontos e traços, / separa palavras" },
  { id: "a1z26", nome: "A1Z26", dica: "número = posição da letra" },
  { id: "vig", nome: "Vigenère", dica: "precisa da chave" },
  { id: "bacon", nome: "Bacon", dica: "cinco A/B por letra" },
  { id: "bf", nome: "Brainfuck", dica: "oito comandos, uma fita" },
  { id: "ini", nome: "Iniciais", dica: "primeira letra de cada linha" },
];

export default function Toolkit() {
  const [tipo, setTipo] = useState("hex");
  const [texto, setTexto] = useState("");
  const [chave, setChave] = useState("MINERVA");
  const [copiado, setCopiado] = useState(false);
  const [hexModo, setHexModo] = useState("decodificar");

  const saida = useMemo(() => {
    if (!texto.trim()) return { vazio: true };
    switch (tipo) {
      case "b64":
        return { valor: deBase64(texto), extra: paraBase64(texto) };
      case "hex":
        return {
          valor: hexModo === "decodificar" ? deHex(texto) : paraHex(texto),
        };
      case "bin":
        return { valor: deBinario(texto) };
      case "cesar":
        return { lista: cesarTodos(texto) };
      case "atbash":
        return { valor: atbash(texto) };
      case "rot13":
        return { valor: rot13(texto) };
      case "morse":
        return { valor: deMorse(texto) };
      case "a1z26":
        return { valor: deA1Z26(texto) };
      case "vig":
        return { valor: vigenere(texto, chave, true), extra: vigenere(texto, chave, false) };
      case "bacon":
        return { valor: deBacon(texto) };
      case "bf":
        return { valor: deBrainfuck(texto) };
      case "ini":
        return { valor: iniciaisDeLinhas(texto) };
      default:
        return { valor: null };
    }
  }, [tipo, texto, chave, hexModo]);

  const ativo = TIPOS.find((t) => t.id === tipo);

  async function copiar() {
    const alvo = saida.lista
      ? saida.lista.map((l) => `${l.n}: ${l.texto}`).join("\n")
      : saida.valor ?? "";
    try {
      await navigator.clipboard.writeText(alvo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1400);
    } catch {
      /* clipboard bloqueado */
    }
  }

  return (
    <div className="tool">
      <header className="tool__head">
        <span className="label">terminal auxiliar</span>
        <h2 className="tool__title">Decodificador</h2>
        <p className="tool__sub">
          Tudo roda aqui dentro. Cole o que você recuperou, escolha a família da cifra e leia a
          saída. Nada é enviado para lugar nenhum.
        </p>
      </header>

      <div className="tool__grid">
        <nav className="tool__tipos" aria-label="Tipo de cifra">
          {TIPOS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="tool__tipo"
              aria-current={t.id === tipo ? "true" : undefined}
              onClick={() => setTipo(t.id)}
            >
              <span>{t.nome}</span>
              <i>{t.dica}</i>
            </button>
          ))}
        </nav>

        <div className="tool__work">
          <label className="tool__field">
            <span className="pz__flabel">entrada</span>
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={6}
              spellCheck={false}
              placeholder={
                tipo === "hex"
                  ? hexModo === "decodificar"
                    ? "48 65 6C 6C 6F"
                    : "digite o texto"
                  : ativo?.dica
              }
            />
          </label>

          {tipo === "hex" && (
            <div className="tool__hexmodo" role="group" aria-label="Sentido da conversão">
              <button
                type="button"
                aria-pressed={hexModo === "decodificar"}
                onClick={() => setHexModo("decodificar")}
              >
                HEX → TEXTO
              </button>
              <button
                type="button"
                aria-pressed={hexModo === "codificar"}
                onClick={() => setHexModo("codificar")}
              >
                TEXTO → HEX
              </button>
            </div>
          )}

          {tipo === "vig" && (
            <label className="tool__field tool__field--chave">
              <span className="pz__flabel">chave</span>
              <input value={chave} onChange={(e) => setChave(e.target.value)} spellCheck={false} />
            </label>
          )}

          <div className="tool__out">
            <div className="tool__outbar">
              <span className="label">saída</span>
              <button type="button" className="tool__copy" onClick={copiar}>
                {copiado ? "copiado" : "copiar"}
              </button>
            </div>

            {saida.vazio && <p className="tool__empty">aguardando entrada…</p>}

            {!saida.vazio && saida.lista && (
              <ol className="tool__lista">
                {saida.lista.map((l) => (
                  <li key={l.n}>
                    <b>{String(l.n).padStart(2, "0")}</b>
                    <span>{l.texto}</span>
                  </li>
                ))}
              </ol>
            )}

            {!saida.vazio && !saida.lista && (
              <>
                <pre className="tool__valor">{saida.valor ?? "não foi possível decodificar"}</pre>
                {saida.extra && (
                  <p className="tool__extra">
                    <span className="label">caminho inverso</span>
                    <code>{saida.extra}</code>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
