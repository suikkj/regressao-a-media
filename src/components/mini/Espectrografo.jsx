import { useCallback, useEffect, useRef, useState } from "react";

/**
 * ESPECTRÓGRAFO — analisador de espectro do rack.
 *
 * Decodifica o WAV no próprio navegador (decodeAudioData), roda uma STFT com
 * FFT radix-2 escrita à mão e desenha o resultado no canvas. É a ferramenta
 * que o jogador ganha ao hackear o satélite: com ela, o áudio do arquivo
 * deixa de ser som e passa a ser imagem.
 */

const ARQUIVOS = [
  { id: "canal_09.wav", rotulo: "CANAL 09" },
  { id: "pulso_07.wav", rotulo: "PULSO 07" },
  { id: "sequencia_13.wav", rotulo: "SEQUÊNCIA 13" },
  { id: "portadora.wav", rotulo: "PORTADORA" },
];

const JANELA = 1024;

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    const meio = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < meio; k += 1) {
        const a = i + k;
        const b = a + meio;
        const vr = re[b] * cr - im[b] * ci;
        const vi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - vr;
        im[b] = im[a] - vi;
        re[a] += vr;
        im[a] += vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = ncr;
      }
    }
  }
}

function cor(v) {
  // carvão → oliva → latão → osso
  const paradas = [
    [10, 13, 10],
    [38, 44, 30],
    [104, 86, 38],
    [217, 165, 74],
    [237, 234, 227],
  ];
  const t = Math.max(0, Math.min(0.999, v)) * (paradas.length - 1);
  const i = Math.floor(t);
  const f = t - i;
  const a = paradas[i];
  const b = paradas[i + 1];
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

export default function Espectrografo() {
  const [arquivo, setArquivo] = useState(ARQUIVOS[0].id);
  const [estado, setEstado] = useState("carregando"); // carregando | ok | erro
  const [meta, setMeta] = useState(null);
  const canvasRef = useRef(null);
  const ctxAudio = useRef(null);

  const analisar = useCallback(async (nome) => {
    setEstado("carregando");
    setMeta(null);
    try {
      if (!ctxAudio.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        ctxAudio.current = new Ctx();
      }
      const resp = await fetch(`/arquivos/${nome}`);
      if (!resp.ok) throw new Error(String(resp.status));
      const bruto = await resp.arrayBuffer();
      const audio = await ctxAudio.current.decodeAudioData(bruto);

      const dados = audio.getChannelData(0);
      const taxa = audio.sampleRate;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const largura = Math.min(880, Math.floor(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
      const altura = 300;
      canvas.width = largura;
      canvas.height = altura;
      const ctx = canvas.getContext("2d");
      const img = ctx.createImageData(largura, altura);
      const meia = JANELA / 2;

      const janela = new Float32Array(JANELA);
      for (let i = 0; i < JANELA; i += 1) {
        janela[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (JANELA - 1));
      }

      const re = new Float32Array(JANELA);
      const im = new Float32Array(JANELA);
      const passo = Math.max(1, Math.floor((dados.length - JANELA) / largura));
      let pico = 0.0001;

      // primeira passada: magnitudes
      const colunas = [];
      for (let x = 0; x < largura; x += 1) {
        const off = x * passo;
        for (let i = 0; i < JANELA; i += 1) {
          re[i] = (dados[off + i] || 0) * janela[i];
          im[i] = 0;
        }
        fft(re, im);
        const col = new Float32Array(meia);
        for (let k = 0; k < meia; k += 1) {
          const mag = Math.sqrt(re[k] * re[k] + im[k] * im[k]) / meia;
          col[k] = mag;
          if (mag > pico) pico = mag;
        }
        colunas.push(col);
      }

      // segunda passada: desenho normalizado em dB
      for (let x = 0; x < largura; x += 1) {
        const col = colunas[x];
        for (let y = 0; y < altura; y += 1) {
          const k = Math.floor(((altura - 1 - y) / altura) * (meia - 1));
          const mag = col[k] / pico;
          const db = 20 * Math.log10(mag + 1e-9);
          const v = Math.max(0, Math.min(1, (db + 62) / 62));
          const [r, g, b] = cor(v);
          const p = (y * largura + x) * 4;
          img.data[p] = r;
          img.data[p + 1] = g;
          img.data[p + 2] = b;
          img.data[p + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      setMeta({
        duracao: audio.duration,
        taxa,
        canais: audio.numberOfChannels,
      });
      setEstado("ok");
    } catch {
      setEstado("erro");
    }
  }, []);

  useEffect(() => {
    analisar(arquivo);
  }, [arquivo, analisar]);

  const salvar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `espectro-${arquivo.replace(".wav", "")}.png`;
    a.click();
  };

  return (
    <div className="inst">
      <header className="inst__head">
        <span className="inst__id">ANL-11 / análise espectral</span>
        <h3 className="inst__title">Espectrógrafo</h3>
        <p className="inst__desc">
          Converte amplitude em imagem: tempo no eixo horizontal, frequência no
          vertical, intensidade na cor. O que o ouvido descarta, o olho lê.
        </p>
      </header>

      <div className="esp">
        <div className="esp__tabs" role="tablist">
          {ARQUIVOS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={arquivo === a.id}
              className="esp__tab"
              onClick={() => setArquivo(a.id)}
            >
              {a.rotulo}
            </button>
          ))}
        </div>

        <div className="esp__quadro">
          <canvas ref={canvasRef} className="esp__canvas" aria-label="Espectrograma do áudio selecionado" />
          <div className="esp__eixos" aria-hidden="true">
            <span className="esp__eixo-y">agudo</span>
            <span className="esp__eixo-y esp__eixo-y--baixo">grave</span>
            <span className="esp__eixo-x">0 s</span>
            <span className="esp__eixo-x esp__eixo-x--fim">
              {meta ? `${meta.duracao.toFixed(2)} s` : "—"}
            </span>
          </div>
          {estado === "carregando" ? <p className="esp__aviso">analisando…</p> : null}
          {estado === "erro" ? (
            <p className="esp__aviso esp__aviso--erro">
              o arquivo não abriu. recarregue a página e tente outra faixa.
            </p>
          ) : null}
        </div>

        <div className="esp__pe">
          <span>
            {meta ? `${meta.taxa} Hz · ${meta.canais} canal(is) · FFT ${JANELA}` : "aguardando decodificação"}
          </span>
          <a className="artifact__dl esp__down" href={`/arquivos/${arquivo}`} download>
            baixar áudio
          </a>
          <button className="btn btn--ghost btn--mini" type="button" onClick={salvar} disabled={estado !== "ok"}>
            Salvar imagem
          </button>
        </div>
      </div>
    </div>
  );
}
