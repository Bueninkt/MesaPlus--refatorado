import { useEffect, useRef } from 'react';
import styles from './WebGLBackground.module.css';

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_energy;

float hash(float n) {
  return fract(sin(n) * 43758.5453123);
}

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(float x) {
  float i = floor(x);
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash(i), hash(i + 1.0), f);
}

float fbm(float x) {
  float val = 0.0;
  float amp = 0.5;
  float freq = 1.0;
  for (int i = 0; i < 5; i++) {
    val += amp * noise(x * freq);
    freq *= 2.17;
    amp *= 0.48;
  }
  return val;
}

float motes(vec2 uv, float density, float t) {
  vec2 cell = floor(uv * density);
  vec2 sub = fract(uv * density);
  float h = hash2(cell);
  float activeMote = step(0.968, h);
  float size = 0.04 + h * 0.055;
  vec2 center = vec2(
    hash2(cell + 100.0) + 0.08 * sin(t * 0.6 + h * 6.28),
    hash2(cell + 200.0) + 0.08 * cos(t * 0.5 + h * 6.28)
  );
  float d = length(sub - center);
  float glow = activeMote * smoothstep(size, 0.0, d);
  glow *= 0.55 + 0.45 * sin(t * (0.9 + h * 2.2) + h * 6.28);
  return glow;
}

float lightStreak(vec2 uv, float t) {
  float cycle = mod(t * 0.11, 1.0);
  float seed = floor(t * 0.11);
  float h = hash(seed * 7.31);
  float h2 = hash(seed * 13.17);
  if (h > 0.38) return 0.0;
  vec2 start = vec2(0.18 + h2 * 0.58, 0.72 + h * 0.2);
  vec2 dir = normalize(vec2(1.0, -0.45 - h * 0.25));
  float progress = smoothstep(0.0, 0.75, cycle);
  vec2 pos = start + dir * progress * 0.48;
  vec2 toP = uv - pos;
  float along = dot(toP, dir);
  float perp = length(toP - dir * along);
  float trail = smoothstep(0.0, -0.14, along) * smoothstep(-0.22, -0.05, along);
  float core = smoothstep(0.004, 0.0, perp) * trail;
  float glow = smoothstep(0.018, 0.0, perp) * trail * 0.35;
  float fade = smoothstep(0.0, 0.12, cycle) * smoothstep(0.82, 0.55, cycle);
  return (core + glow) * fade;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);

  vec2 mouse = u_mouse * 2.0 - 1.0;
  vec2 diffMouse = vec2((uv.x - u_mouse.x) * aspect, uv.y - u_mouse.y);
  float mouseDist = length(diffMouse);

  /* Céu claro Bevel Light: Porcelain -> Ice -> Pastel Sky */
  vec3 skyTop = vec3(0.976, 0.988, 0.998);
  vec3 skyMid = vec3(0.933, 0.965, 0.994);
  vec3 skyBottom = vec3(0.882, 0.945, 0.965);

  vec3 col = mix(skyBottom, skyMid, smoothstep(0.25, 0.62, uv.y));
  col = mix(col, skyTop, smoothstep(0.62, 1.0, uv.y));

  /* Aura atmosférica Mint (#96C9BE) + Sky (#DCECFC) + toque solar Amber (#F7CF2D) */
  float horizonY = 0.38;
  float horizonGlow = exp(-pow((uv.y - horizonY) * 3.4, 2.0));
  col = mix(col, vec3(0.845, 0.938, 0.922), horizonGlow * 0.42);

  float warmSunGlow = exp(-pow((uv.x - 0.78) * 2.1, 2.0)) * exp(-pow((uv.y - 0.68) * 2.4, 2.0));
  col = mix(col, vec3(0.988, 0.945, 0.780), warmSunGlow * 0.28);

  /* Halo interativo direto sob o cursor do mouse */
  float cursorAura = exp(-mouseDist * mouseDist * 7.5);
  float cursorCore = exp(-mouseDist * mouseDist * 26.0);
  col = mix(col, vec3(0.815, 0.935, 0.910), cursorAura * (0.34 + 0.16 * u_energy));
  col += vec3(0.059, 0.463, 0.431) * cursorCore * (0.055 + 0.055 * u_energy);

  /* Partículas luminosas sutis no céu */
  vec2 moteUv = uv * vec2(aspect, 1.0);
  float moteField = motes(moteUv, 36.0, u_time) + motes(moteUv + 240.0, 62.0, u_time) * 0.65;

  /* Ondulação reativa à posição X do cursor */
  float cursorWave = exp(-pow((uv.x - u_mouse.x) * 3.2, 2.0)) * (0.012 + 0.022 * u_energy);

  float skyMask = 1.0;
  float xC;
  float yS;
  float prof;
  float mTop;
  float mtn;
  float rDist;
  float rRim;
  float rEmerald;
  vec3 lC;

  /* Camada 0 — Horizonte Pastel Sky (#DCECFC) */
  lC = vec3(0.863, 0.925, 0.988);
  xC = uv.x * aspect * 1.45 + u_time * 0.008 + mouse.x * 0.022;
  yS = mouse.y * 0.010 + cursorWave * 0.35;
  prof = fbm(xC) * 0.095 + fbm(xC * 0.32 + 17.0) * 0.065;
  mTop = 0.42 + prof + yS;
  mtn = smoothstep(mTop + 0.0035, mTop - 0.0015, uv.y);
  rDist = abs(uv.y - mTop);
  rRim = smoothstep(0.011, 0.0, rDist);
  col = mix(col, lC, mtn * 0.78);
  col += vec3(1.0, 1.0, 1.0) * rRim * 0.32;
  skyMask *= (1.0 - mtn);

  /* Camada 1 — Ice Mint (#D1ECE7) */
  lC = vec3(0.820, 0.925, 0.906);
  xC = uv.x * aspect * 1.85 + u_time * 0.014 + mouse.x * 0.040;
  yS = mouse.y * 0.016 + cursorWave * 0.55;
  prof = fbm(xC + 11.0) * 0.115 + fbm(xC * 0.3 + 34.0) * 0.08;
  mTop = 0.34 + prof + yS;
  mtn = smoothstep(mTop + 0.0035, mTop - 0.0015, uv.y);
  rDist = abs(uv.y - mTop);
  rRim = smoothstep(0.011, 0.0, rDist);
  col = mix(col, lC, mtn * 0.80);
  col += vec3(1.0, 1.0, 1.0) * rRim * 0.34;
  skyMask *= (1.0 - mtn);

  /* Camada 2 — Bevel Mint Suave (#C0E4DC) */
  lC = vec3(0.753, 0.894, 0.863);
  xC = uv.x * aspect * 2.35 + u_time * 0.022 + mouse.x * 0.062;
  yS = mouse.y * 0.024 + cursorWave * 0.75;
  prof = fbm(xC + 23.0) * 0.135 + fbm(xC * 0.3 + 51.0) * 0.09;
  mTop = 0.26 + prof + yS;
  mtn = smoothstep(mTop + 0.0035, mTop - 0.0015, uv.y);
  rDist = abs(uv.y - mTop);
  rRim = smoothstep(0.010, 0.0, rDist);
  rEmerald = smoothstep(0.028, 0.0, rDist) * cursorAura;
  col = mix(col, lC, mtn * 0.82);
  col += vec3(1.0, 1.0, 1.0) * rRim * 0.36;
  col = mix(col, vec3(0.588, 0.788, 0.745), rEmerald * 0.35);
  skyMask *= (1.0 - mtn);

  /* Camada 3 — Sage Mint (#ADDAD0) */
  lC = vec3(0.678, 0.855, 0.816);
  xC = uv.x * aspect * 2.9 + u_time * 0.032 + mouse.x * 0.086;
  yS = mouse.y * 0.032 + cursorWave * 0.95;
  prof = fbm(xC + 39.0) * 0.12 + fbm(xC * 0.3 + 68.0) * 0.082;
  mTop = 0.17 + prof + yS;
  mtn = smoothstep(mTop + 0.0035, mTop - 0.0015, uv.y);
  rDist = abs(uv.y - mTop);
  rRim = smoothstep(0.010, 0.0, rDist);
  rEmerald = smoothstep(0.03, 0.0, rDist) * cursorAura;
  col = mix(col, lC, mtn * 0.78);
  col += vec3(1.0, 1.0, 1.0) * rRim * 0.38;
  col = mix(col, vec3(0.059, 0.463, 0.431), rEmerald * 0.18);
  skyMask *= (1.0 - mtn);

  /* Camada 4 — Primeiro Plano Esmeralda Pastel (#99CFC3) */
  lC = vec3(0.600, 0.812, 0.765);
  xC = uv.x * aspect * 3.6 + u_time * 0.044 + mouse.x * 0.115;
  yS = mouse.y * 0.042 + cursorWave * 1.15;
  prof = fbm(xC + 57.0) * 0.095 + fbm(xC * 0.3 + 85.0) * 0.065;
  mTop = 0.08 + prof + yS;
  mtn = smoothstep(mTop + 0.0035, mTop - 0.0015, uv.y);
  rDist = abs(uv.y - mTop);
  rRim = smoothstep(0.010, 0.0, rDist);
  col = mix(col, lC, mtn * 0.72);
  col += vec3(1.0, 1.0, 1.0) * rRim * 0.35;
  skyMask *= (1.0 - mtn);

  /* Brilhos sutis e trilha luminosa no céu */
  col += vec3(1.0, 0.98, 0.90) * moteField * skyMask * 0.55;
  float streak = lightStreak(moteUv, u_time);
  col += vec3(0.059, 0.463, 0.431) * streak * skyMask * 0.22;

  /* Véu luminoso suave para garantir contraste WCAG AA impecável em toda a UI */
  col = mix(col, vec3(0.978, 0.988, 0.996), 0.22);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl, source, type) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function WebGLBackground({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl =
      canvas.getContext('webgl', {
        antialias: true,
        alpha: false,
        powerPreference: 'low-power',
      }) || canvas.getContext('experimental-webgl');

    if (!gl) return undefined;

    const vs = compileShader(gl, VERTEX_SHADER, gl.VERTEX_SHADER);
    const fs = compileShader(gl, FRAGMENT_SHADER, gl.FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) return undefined;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return undefined;
    }

    gl.useProgram(program);

    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uEnergy = gl.getUniformLocation(program, 'u_energy');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let targetX = 0.5;
    let targetY = 0.58;
    let smoothX = 0.5;
    let smoothY = 0.58;
    let energy = 0;

    const updatePointer = (clientX, clientY) => {
      const nextX = Math.min(1, Math.max(0, clientX / Math.max(window.innerWidth, 1)));
      const nextY = Math.min(1, Math.max(0, 1 - clientY / Math.max(window.innerHeight, 1)));
      const delta = Math.hypot(nextX - targetX, nextY - targetY);
      energy = Math.min(1, energy + delta * 4.5);
      targetX = nextX;
      targetY = nextY;
    };

    const handleMouseMove = (event) => {
      updatePointer(event.clientX, event.clientY);
    };

    const handleTouchMove = (event) => {
      const touch = event.touches?.[0];
      if (touch) {
        updatePointer(touch.clientX, touch.clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = Boolean(mediaQuery?.matches);
    let rafId = 0;

    const renderFrame = (timestamp) => {
      const seconds = reducedMotion ? 0 : timestamp * 0.001;
      smoothX += (targetX - smoothX) * 0.065;
      smoothY += (targetY - smoothY) * 0.065;
      energy *= 0.94;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, seconds);
      gl.uniform2f(uMouse, smoothX, smoothY);
      gl.uniform1f(uEnergy, energy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleMotionPreferenceChange = (event) => {
      reducedMotion = Boolean(event.matches);
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        renderFrame(0);
      } else {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    mediaQuery?.addEventListener?.('change', handleMotionPreferenceChange);

    if (reducedMotion) {
      renderFrame(0);
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      mediaQuery?.removeEventListener?.('change', handleMotionPreferenceChange);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div className={`${styles.backdrop} ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
