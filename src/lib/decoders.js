/**
 * Decodificadores do terminal.
 *
 * Tudo roda no navegador, sem dependência. A ideia é que o jogador não precise
 * sair do site para testar as cifras mais comuns — só para as que exigem
 * ferramenta externa (espectrograma, EXIF, binwalk).
 *
 * Cada função devolve string ou null quando não faz sentido.
 */

const ALFA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const semAcento = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

/* ───────── base64 ───────── */

export function deBase64(texto) {
  const limpo = String(texto)
    .trim()
    .replace(/\s+/g, "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  if (!limpo) return null;
  const comPadding = limpo + "=".repeat((4 - (limpo.length % 4)) % 4);
  try {
    const bin = atob(comPadding);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

export function paraBase64(texto) {
  const bytes = new TextEncoder().encode(String(texto));
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

/* ───────── hex / binário ───────── */

export function deHex(texto) {
  const limpo = String(texto).replace(/0x/gi, "").replace(/[^0-9a-f]/gi, "");
  if (limpo.length < 2) return null;
  const pares = limpo.match(/.{1,2}/g) ?? [];
  const bytes = pares
    .filter((p) => p.length === 2)
    .map((p) => parseInt(p, 16))
    .filter((n) => !Number.isNaN(n));
  if (!bytes.length) return null;
  return new TextDecoder("utf-8", { fatal: false }).decode(Uint8Array.from(bytes));
}

/** Texto → hex UTF-8, em pares separados por espaço. */
export function paraHex(texto) {
  return [...new TextEncoder().encode(String(texto))]
    .map((byte) => byte.toString(16).padStart(2, "0").toUpperCase())
    .join(" ");
}

export function deBinario(texto) {
  const limpo = String(texto).replace(/[^01]/g, "");
  if (limpo.length < 8) return null;
  const grupos = limpo.match(/.{8}/g) ?? [];
  return grupos.map((g) => String.fromCharCode(parseInt(g, 2))).join("");
}

/* ───────── substituição ───────── */

export function atbash(texto) {
  return String(texto).replace(/[a-zA-Z]/g, (c) => {
    const up = c === c.toUpperCase();
    const i = ALFA.indexOf(c.toUpperCase());
    const out = ALFA[25 - i];
    return up ? out : out.toLowerCase();
  });
}

export function cesar(texto, deslocamento) {
  const k = ((deslocamento % 26) + 26) % 26;
  return String(texto).replace(/[a-zA-Z]/g, (c) => {
    const up = c === c.toUpperCase();
    const i = ALFA.indexOf(c.toUpperCase());
    const out = ALFA[(i + k) % 26];
    return up ? out : out.toLowerCase();
  });
}

export function cesarTodos(texto) {
  return Array.from({ length: 25 }, (_, i) => ({
    n: i + 1,
    texto: cesar(texto, -(i + 1)),
  }));
}

export function rot13(texto) {
  return cesar(texto, 13);
}

/* ───────── vigenère ───────── */

export function vigenere(texto, chave, decodificar = true) {
  const k = semAcento(String(chave)).replace(/[^A-Z]/g, "");
  if (!k) return null;
  let j = 0;
  return String(texto).replace(/[a-zA-Z]/g, (c) => {
    const up = c === c.toUpperCase();
    const i = ALFA.indexOf(c.toUpperCase());
    const shift = ALFA.indexOf(k[j % k.length]);
    const out = ALFA[(i + (decodificar ? -shift : shift) + 26) % 26];
    j += 1;
    return up ? out : out.toLowerCase();
  });
}

/* ───────── morse ───────── */

const MORSE = {
  ".-": "A", "-...": "B", "-.-.": "C", "-..": "D", ".": "E", "..-.": "F",
  "--.": "G", "....": "H", "..": "I", ".---": "J", "-.-": "K", ".-..": "L",
  "--": "M", "-.": "N", "---": "O", ".--.": "P", "--.-": "Q", ".-.": "R",
  "...": "S", "-": "T", "..-": "U", "...-": "V", ".--": "W", "-..-": "X",
  "-.--": "Y", "--..": "Z", "-----": "0", ".----": "1", "..---": "2",
  "...--": "3", "....-": "4", ".....": "5", "-....": "6", "--...": "7",
  "---..": "8", "----.": "9",
};

export function deMorse(texto) {
  const normal = String(texto)
    .replace(/[·•]/g, ".")
    .replace(/[—_]/g, "-")
    .replace(/\|/g, "/")
    .trim();
  if (!normal) return null;
  return normal
    .split(/\s*\/\s*|\s{3,}/)
    .map((palavra) =>
      palavra
        .trim()
        .split(/\s+/)
        .map((c) => MORSE[c] ?? "?")
        .join("")
    )
    .join(" ");
}

/* ───────── números ───────── */

export function deA1Z26(texto) {
  const nums = String(texto).match(/\d+/g);
  if (!nums) return null;
  return nums
    .map((n) => {
      const v = parseInt(n, 10);
      return v >= 1 && v <= 26 ? ALFA[v - 1] : "?";
    })
    .join("");
}

const BACON = {
  AAAAA: "A", AAAAB: "B", AAABA: "C", AAABB: "D", AABAA: "E", AABAB: "F",
  AABBA: "G", AABBB: "H", ABAAA: "I", ABAAB: "K", ABABA: "L", ABABB: "M",
  ABBAA: "N", ABBAB: "O", ABBBA: "P", ABBBB: "Q", BAAAA: "R", BAAAB: "S",
  BAABA: "T", BAABB: "U", BABAA: "V", BABAB: "W", BABBA: "X", BABBB: "Z",
};

export function deBacon(texto) {
  const grupos = String(texto)
    .toUpperCase()
    .replace(/[^AB]/g, "")
    .match(/.{5}/g);
  if (!grupos) return null;
  return grupos.map((g) => BACON[g] ?? "?").join("");
}

export function deBrainfuck(texto) {
  const codigo = String(texto).replace(/[^+\-<>.,[\]]/g, "");
  if (!codigo) return null;
  const mem = new Uint8Array(30000);
  let p = 0;
  let i = 0;
  let out = "";
  let passos = 0;
  while (i < codigo.length && passos < 3000000) {
    const c = codigo[i];
    if (c === ">") p = Math.min(29999, p + 1);
    else if (c === "<") p = Math.max(0, p - 1);
    else if (c === "+") mem[p] = (mem[p] + 1) & 255;
    else if (c === "-") mem[p] = (mem[p] - 1) & 255;
    else if (c === ".") out += String.fromCharCode(mem[p]);
    else if (c === ",") mem[p] = 0;
    else if (c === "[") {
      if (mem[p] === 0) {
        let d = 1;
        while (d && i + 1 < codigo.length) {
          i += 1;
          if (codigo[i] === "[") d += 1;
          else if (codigo[i] === "]") d -= 1;
        }
      }
    } else if (c === "]") {
      if (mem[p] !== 0) {
        let d = 1;
        while (d && i - 1 >= 0) {
          i -= 1;
          if (codigo[i] === "]") d += 1;
          else if (codigo[i] === "[") d -= 1;
        }
      }
    }
    i += 1;
    passos += 1;
  }
  return out || null;
}

/* ───────── utilidades ───────── */

export function contarLetras(texto) {
  return String(texto).replace(/[^a-zA-ZÀ-ÿ]/g, "").length;
}

export function iniciaisDeLinhas(texto) {
  return String(texto)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l[0])
    .join("");
}
