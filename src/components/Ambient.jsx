import { useEffect, useRef } from "react";
import { reduzirMovimento, glitch } from "../lib/anim.js";

/**
 * Camada ambiente: shader WebGL de fundo (grão de filme, varredura, grade e
 * vinheta) que reage ao ponteiro e a eventos de "glitch".
 *
 * WebGL cru, sem three.js — são 40 linhas de shader e economiza ~150 KB.
 * Se o contexto falhar, o canvas simplesmente não aparece e o fundo CSS do
 * site assume; nada quebra.
 */

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_glitch;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 px = gl_FragCoord.xy;

  float grain = hash(px + vec2(u_time * 61.0, u_time * 37.0));
  float scan = 0.5 + 0.5 * sin(uv.y * u_res.y * 3.14159);
  float vign = smoothstep(1.15, 0.25, length(uv - 0.5));

  float gx = step(0.9975, fract(uv.x * 84.0));
  float gy = step(0.9975, fract(uv.y * 48.0));
  float grade = (gx + gy) * 0.035;

  float d = length((uv - u_mouse) * vec2(1.4, 1.0));
  float halo = smoothstep(0.55, 0.0, d) * 0.045;

  vec3 col = vec3(0.031, 0.039, 0.031);
  col += vec3(0.85, 0.65, 0.29) * (grain * 0.038 + halo + grade);
  col -= vec3(0.018) * scan;
  col *= vign * 0.92 + 0.08;

  // rasgo horizontal quando o índice falha
  float faixa = floor(uv.y * 70.0);
  float tear = step(0.994 - u_glitch * 0.06, hash(vec2(faixa, floor(u_time * 12.0))));
  col += vec3(0.75, 0.35, 0.2) * tear * u_glitch * 0.35;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compilar(gl, tipo, fonte) {
  const sh = gl.createShader(tipo);
  gl.shaderSource(sh, fonte);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function Ambient() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });
    if (!gl) return undefined;

    const vs = compilar(gl, gl.VERTEX_SHADER, VERT);
    const fs = compilar(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return undefined;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uGlitch = gl.getUniformLocation(prog, "u_glitch");

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const redimensionar = () => {
      w = Math.floor(window.innerWidth * dpr);
      h = Math.floor(window.innerHeight * dpr);
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };
    redimensionar();
    window.addEventListener("resize", redimensionar);

    const mouse = { x: 0.5, y: 0.5 };
    const alvo = { x: 0.5, y: 0.5 };
    const mover = (e) => {
      alvo.x = e.clientX / window.innerWidth;
      alvo.y = 1 - e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", mover, { passive: true });

    let forca = 0;
    const aoGlitch = (e) => {
      forca = Math.min(1.6, forca + (e.detail?.intensidade ?? 1));
    };
    window.addEventListener("ram:glitch", aoGlitch);

    const estatico = reduzirMovimento();
    let raf = 0;
    let rodando = true;
    const t0 = performance.now();

    const quadro = (agora) => {
      if (!rodando) return;
      const t = (agora - t0) / 1000;
      mouse.x += (alvo.x - mouse.x) * 0.06;
      mouse.y += (alvo.y - mouse.y) * 0.06;
      forca *= 0.94;

      gl.uniform1f(uTime, estatico ? 0 : t);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uGlitch, forca);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (!estatico) raf = requestAnimationFrame(quadro);
    };

    const aoVisibilidade = () => {
      if (document.hidden) {
        rodando = false;
        cancelAnimationFrame(raf);
      } else if (!estatico) {
        rodando = true;
        raf = requestAnimationFrame(quadro);
      }
    };
    document.addEventListener("visibilitychange", aoVisibilidade);

    raf = requestAnimationFrame(quadro);

    return () => {
      rodando = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", redimensionar);
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("ram:glitch", aoGlitch);
      document.removeEventListener("visibilitychange", aoVisibilidade);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return <canvas ref={ref} className="ambient" aria-hidden="true" />;
}

/** Dispara um pulso de glitch — reexportado para quem importa o componente. */
export { glitch };
