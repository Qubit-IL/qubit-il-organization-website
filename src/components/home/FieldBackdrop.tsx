"use client";

import { useEffect, useRef } from "react";
import { tokens } from "@/design/tokens";

/**
 * "Field" hero backdrop: a luminous net receding to a horizon. The net is a massive scalar field
 * obeying the Klein-Gordon equation (φ̈ = c²∇²φ − m²φ, i.e. a Higgs-like field), simulated on the
 * CPU and drawn with raw WebGL (lines + faint vertex points). The mass term is what makes
 * disturbances "breathe" in place and disperse instead of spreading as clean water-like rings.
 *
 * - Pointer = a mass: the net sinks into a smooth gravity well that trails the cursor;
 *   moving it leaves a wake, clicking drops a strong pulse.
 * - Shape: a steep camera puts the horizon near the top so the net covers ~80% of the hero; the mesh
 *   fans out with distance so it spans the full width there. Ocean-like swells (several wave trains
 *   with sharpened crests and deep-water dispersion) roll across it from left to right.
 * - Idle = the vacuum: a constant faint foam of random micro-fluctuations, a virtual particle pair
 *   (two opposite blips that flash and annihilate) every couple of seconds, and now and then a real
 *   particle: a localized lump that oscillates at the field's Compton frequency and slowly disperses.
 * - `paused` freezes the simulation (pause button / prefers-reduced-motion) on its last frame.
 *
 * Pointer events are read from the enclosing <section> so the field reacts even under the hero text.
 */

// ---- Tunables -------------------------------------------------------------------------------
const COLS = 150; // simulation/mesh resolution along x
const ROWS = 120; //  ... and along z (depth)
const SPACING = 0.16; // world units between grid lines
const X0 = -((COLS - 1) * SPACING) / 2;
const Z_NEAR = 2.6; // nearest row (towards the camera)
const Z0 = Z_NEAR - (ROWS - 1) * SPACING; // farthest row
const FAN = 0.05; // mesh widens by this fraction per world unit of depth (fills the width up top)

const CAMERA = { pos: [0, 3, 3.4], target: [0, 0, -3], fov: 52 }; // high enough to see over the rollers; horizon ≈ 20% from the top

const WAVE_C2 = 0.12; // wave speed² (in cells/step²); stability needs 8·WAVE_C2 + MASS2 < 4
const MASS2 = 0.008; // Klein-Gordon mass² per step → lumps wider than ~4 cells "breathe" (~1.5 Hz);
//                     narrower disturbances (wake) still spread as ripples. 0 = plain wave equation.
const DAMPING = 0.9965;
const SUBSTEPS = 2;

const WELL_DEPTH = 0.75; // depth of the gravity well under the pointer
const WELL_RADIUS = 0.55;
const WELL_FOLLOW = 0.075; // how quickly the mass trails the pointer (0..1 per frame)
const WAKE = 0.4; // ripple strength from pointer speed
const CLICK_PULSE = 0.2;
const RIPPLE_GLOW = 3; // how brightly ripples/particles light up the net (was 5)

const EXCITE_EVERY = [1.4, 3.2]; // seconds between real-particle excitations
const EXCITE_AMP = 0.11;
const EXCITE_RADIUS = 5; // cells; wider lumps oscillate coherently, narrow ones just disperse

const FOAM_PER_STEP = 6; // vacuum fluctuations: random micro-kicks per 60 Hz step
const FOAM_AMP = 0.009;

const PAIR_EVERY = [0.5, 1.4]; // seconds between virtual pairs
const PAIR_LIFE = 0.9; // seconds a virtual pair lives before annihilating
const PAIR_AMP = 0.08;
const PAIR_SEP = 4.5; // cells between the two partners at peak
const PAIR_SIZE = 4; // blip radius² in cells²

const SWELL = 1; // ocean swell height multiplier (0 = pure vacuum)
const SWELL_SPEED = 0.55; // time scale of the swell (1 = real deep-water speed at this scale)
const SHARPNESS = 2.2; // crest sharpening (1 = plain sine; higher = peaked crests, flat troughs)
/**
 * Wave trains: travel direction (deg; 0 = toward the viewer, 90 = left → right across the screen),
 * wavelength (world units), height. One dominant long roller sweeps left → right; the rest stay
 * close to that heading so the crests read as long ridges running back toward the horizon.
 */
const OCEAN_WAVES = [
  { dir: 90, len: 16, amp: 1.1 },
  { dir: 98, len: 10, amp: 0.45 },
  { dir: 80, len: 6, amp: 0.2 },
  { dir: 112, len: 3.5, amp: 0.08 },
  { dir: 62, len: 2.2, amp: 0.04 },
];

// Colors and blending come from the --field-* CSS tokens in globals.css (dark + light).
// ---------------------------------------------------------------------------------------------

/** Mesh geometry: how much wider a row at depth z is than the base grid. */
const fanAt = (z: number) => 1 + FAN * Math.max(0, Z_NEAR - z);

/** Deep-water dispersion (ω = √(g·k)): long swells travel faster than short chop, like a real sea. */
const OCEAN = OCEAN_WAVES.map(({ dir, len, amp }) => {
  const k = (2 * Math.PI) / len, r = (dir * Math.PI) / 180;
  return { kx: k * Math.sin(r), kz: k * Math.cos(r), w: -Math.sqrt(9.8 * k), a: amp };
});
/** 0..1 wave profile with sharpened crests and wide troughs. */
const crest = (phase: number) => ((Math.sin(phase) + 1) / 2) ** SHARPNESS;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Vec3 = [number, number, number];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};

const VERT = `
attribute vec3 aXZF; // x, z, fade
attribute vec2 aHG; // height, glow
uniform mat4 uMVP;
uniform float uPointSize;
varying float vGlow;
varying float vFade;
void main() {
  vec3 p = vec3(aXZF.x, aHG.x, aXZF.y);
  gl_Position = uMVP * vec4(p, 1.0);
  gl_PointSize = uPointSize;
  vGlow = aHG.y;
  vFade = aXZF.z;
}`;

const FRAG = `
precision mediump float;
uniform vec3 uBase;
uniform vec3 uHot;
uniform float uAlpha;
uniform float uGain;
uniform float uIsPoint;
varying float vGlow;
varying float vFade;
void main() {
  if (uIsPoint > 0.5) {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
  }
  float g = clamp(vGlow, 0.0, 1.0);
  vec3 col = mix(uBase, uHot, g);
  float a = min(1.0, vFade * (uAlpha + g * 0.85) * uGain);
  gl_FragColor = vec4(col * a, a);
}`;

export function FieldBackdrop({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) kickRef.current();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    // Listen on the hero section (not the wrapper div), so the field also reacts under the text.
    const host = canvas?.closest("section") ?? canvas?.parentElement;
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl", { antialias: true, premultipliedAlpha: true, alpha: true });
    if (!gl) return; // CSS gradient behind the canvas remains as fallback

    // ---- GL setup ----
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const n = COLS * ROWS;
    const xz = new Float32Array(n * 3); // fanned x, z, static fade (far edge + sides)
    for (let j = 0; j < ROWS; j++) {
      const z = Z0 + j * SPACING;
      for (let i = 0; i < COLS; i++) {
        const k = j * COLS + i;
        const u = Math.abs(i - (COLS - 1) / 2) / ((COLS - 1) / 2);
        xz[k * 3] = (X0 + i * SPACING) * fanAt(z);
        xz[k * 3 + 1] = z;
        xz[k * 3 + 2] = smooth(Z0, Z0 + 6, z) * (1 - smooth(0.6, 1, u));
      }
    }
    const xzBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, xzBuf);
    gl.bufferData(gl.ARRAY_BUFFER, xz, gl.STATIC_DRAW);
    const aXZF = gl.getAttribLocation(prog, "aXZF");
    gl.enableVertexAttribArray(aXZF);
    gl.vertexAttribPointer(aXZF, 3, gl.FLOAT, false, 0, 0);

    const hg = new Float32Array(n * 2);
    const hgBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, hgBuf);
    gl.bufferData(gl.ARRAY_BUFFER, hg, gl.DYNAMIC_DRAW);
    const aHG = gl.getAttribLocation(prog, "aHG");
    gl.enableVertexAttribArray(aHG);
    gl.vertexAttribPointer(aHG, 2, gl.FLOAT, false, 0, 0);

    // Line indices: rows along x, then columns along z.
    const idx: number[] = [];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS - 1; i++) idx.push(j * COLS + i, j * COLS + i + 1);
    for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS - 1; j++) idx.push(j * COLS + i, (j + 1) * COLS + i);
    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uMVP = u("uMVP"), uPointSize = u("uPointSize"), uAlpha = u("uAlpha"), uIsPoint = u("uIsPoint");
    gl.enable(gl.BLEND);

    /** Reads the --field-* tokens for the active theme: colors, gain and whether light is additive. */
    const hex = (v: string) => {
      const h = v.trim().replace("#", "");
      return [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16) / 255);
    };
    const applyTheme = () => {
      const cs = getComputedStyle(canvas);
      gl.uniform3fv(u("uBase"), hex(cs.getPropertyValue("--field-line") || tokens.field.dark.line));
      gl.uniform3fv(u("uHot"), hex(cs.getPropertyValue("--field-hot") || tokens.field.dark.hot));
      gl.uniform1f(u("uGain"), parseFloat(cs.getPropertyValue("--field-gain")) || 1);
      // Dark: add light onto navy. Light: premultiplied "over", so the net reads as ink on white.
      if (parseFloat(cs.getPropertyValue("--field-additive")) === 0) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      else gl.blendFunc(gl.ONE, gl.ONE);
    };
    applyTheme();
    gl.clearColor(0, 0, 0, 0);

    // ---- Camera ----
    const eye = CAMERA.pos as Vec3;
    const fwd = norm(sub(CAMERA.target as Vec3, eye));
    const right = norm(cross(fwd, [0, 1, 0]));
    const up = cross(right, fwd);
    const tanHalf = Math.tan((CAMERA.fov * Math.PI) / 360);
    let aspect = 1;
    let dpr = 1;

    const updateMatrix = () => {
      const f = 1 / tanHalf, near = 0.1, far = 40;
      // view (column-major)
      const v = [
        right[0], up[0], -fwd[0], 0,
        right[1], up[1], -fwd[1], 0,
        right[2], up[2], -fwd[2], 0,
        -dot(right, eye), -dot(up, eye), dot(fwd, eye), 1,
      ];
      const p = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
      const m = new Float32Array(16);
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++) {
          let s = 0;
          for (let k = 0; k < 4; k++) s += p[k * 4 + r] * v[c * 4 + k];
          m[c * 4 + r] = s;
        }
      gl.uniformMatrix4fv(uMVP, false, m);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      aspect = w / Math.max(h, 1);
      gl.viewport(0, 0, canvas.width, canvas.height);
      updateMatrix();
      render(); // keep a correct frame while paused
    };

    /** Screen point (CSS px relative to canvas) → grid coords on the y=0 plane, or null if above horizon. */
    const pick = (px: number, py: number) => {
      const nx = (px / canvas.clientWidth) * 2 - 1;
      const ny = 1 - (py / canvas.clientHeight) * 2;
      const d: Vec3 = [
        fwd[0] + nx * tanHalf * aspect * right[0] + ny * tanHalf * up[0],
        fwd[1] + nx * tanHalf * aspect * right[1] + ny * tanHalf * up[1],
        fwd[2] + nx * tanHalf * aspect * right[2] + ny * tanHalf * up[2],
      ];
      if (d[1] >= -1e-3) return null;
      const t = -eye[1] / d[1];
      const x = eye[0] + d[0] * t, z = eye[2] + d[2] * t;
      return { i: (x / fanAt(z) - X0) / SPACING, j: (z - Z0) / SPACING };
    };

    // ---- Simulation state ----
    let cur = new Float32Array(n), prev = new Float32Array(n), next = new Float32Array(n);
    const edgeDamp = new Float32Array(n); // absorbing border so waves don't bounce back
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const e = Math.min(i, COLS - 1 - i, j, ROWS - 1 - j);
        edgeDamp[j * COLS + i] = e < 10 ? DAMPING - (10 - e) * 0.012 : DAMPING;
      }

    /** Adds a gaussian bump to the field (to both buffers → an outward ring with no initial velocity). */
    const bump = (ci: number, cj: number, amp: number, radius: number, velocityOnly = false) => {
      const r = Math.ceil(radius * 3);
      const i0 = Math.max(1, Math.floor(ci - r)), i1 = Math.min(COLS - 2, Math.ceil(ci + r));
      const j0 = Math.max(1, Math.floor(cj - r)), j1 = Math.min(ROWS - 2, Math.ceil(cj + r));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const g = amp * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (radius * radius));
          const k = j * COLS + i;
          cur[k] += g;
          if (!velocityOnly) prev[k] += g;
        }
    };

    const pointer = { i: COLS / 2, j: ROWS * 0.7, inside: false };
    const mass = { i: COLS / 2, j: ROWS * 0.7, depth: 0 };
    let nextExcite = 1.5;
    let nextPair = 0.4;
    const pairs: { i: number; j: number; dx: number; dy: number; age: number }[] = [];
    let time = 0;
    let last = performance.now();
    let acc = 0;
    let raf = 0;
    let visible = true;
    const wellR2 = (WELL_RADIUS / SPACING) ** 2;

    const step = (dt: number) => {
      time += dt;

      // Mass trails the pointer; its speed drives the wake.
      const pi = mass.i, pj = mass.j;
      mass.i += (pointer.i - mass.i) * WELL_FOLLOW;
      mass.j += (pointer.j - mass.j) * WELL_FOLLOW;
      mass.depth += ((pointer.inside ? 1 : 0) - mass.depth) * 0.04;
      const speed = Math.hypot(mass.i - pi, mass.j - pj);
      if (mass.depth > 0.05 && speed > 0.02) bump(mass.i, mass.j, -Math.min(speed, 3) * WAKE * 0.02 * mass.depth, 2.2, true);

      // Real particles: a lump at rest, which then oscillates at the Compton frequency.
      nextExcite -= dt;
      if (nextExcite <= 0) {
        nextExcite = EXCITE_EVERY[0] + Math.random() * (EXCITE_EVERY[1] - EXCITE_EVERY[0]);
        bump(COLS * (0.25 + Math.random() * 0.5), ROWS * (0.15 + Math.random() * 0.75), EXCITE_AMP, EXCITE_RADIUS);
      }

      // Vacuum foam: tiny random velocity kicks everywhere.
      for (let f = 0; f < FOAM_PER_STEP; f++) {
        const k = (1 + Math.floor(Math.random() * (ROWS - 2))) * COLS + 1 + Math.floor(Math.random() * (COLS - 2));
        cur[k] += (Math.random() - 0.5) * 2 * FOAM_AMP;
      }

      // Virtual pairs: born together, drawn as an overlay in compose(), gone after PAIR_LIFE.
      nextPair -= dt;
      if (nextPair <= 0) {
        nextPair = PAIR_EVERY[0] + Math.random() * (PAIR_EVERY[1] - PAIR_EVERY[0]);
        const a = Math.random() * Math.PI;
        pairs.push({ i: COLS * (0.2 + Math.random() * 0.6), j: ROWS * (0.12 + Math.random() * 0.8), dx: Math.cos(a), dy: Math.sin(a), age: 0 });
      }
      for (let p = pairs.length - 1; p >= 0; p--) if ((pairs[p].age += dt) >= PAIR_LIFE) pairs.splice(p, 1);

      for (let s = 0; s < SUBSTEPS; s++) {
        for (let j = 1; j < ROWS - 1; j++)
          for (let i = 1; i < COLS - 1; i++) {
            const k = j * COLS + i;
            const lap = cur[k - 1] + cur[k + 1] + cur[k - COLS] + cur[k + COLS] - 4 * cur[k];
            next[k] = (2 * cur[k] - prev[k] + WAVE_C2 * lap - MASS2 * cur[k]) * edgeDamp[k];
          }
        const t = prev;
        prev = cur;
        cur = next;
        next = t;
      }
    };

    const compose = () => {
      const t = time * SWELL_SPEED;
      for (let j = 0; j < ROWS; j++)
        for (let i = 0; i < COLS; i++) {
          const k = j * COLS + i;
          const x = X0 + i * SPACING, z = Z0 + j * SPACING;
          // Ocean swell: wave trains rolling across the screen, slightly warped so the crests bend organically.
          const wx = x + 0.6 * Math.sin(0.21 * z + 0.25 * t);
          let swell = 0;
          for (const w of OCEAN) {
            const phase = w.kx * wx + w.kz * z + w.w * t;
            swell += w.a * (crest(phase) - 0.5);
          }
          swell *= SWELL;
          const r2 = (i - mass.i) ** 2 + (j - mass.j) ** 2;
          const well = mass.depth / (1 + r2 / wellR2);
          const wave = cur[k];
          hg[k * 2] = swell + wave - WELL_DEPTH * well;
          hg[k * 2 + 1] = Math.min(1, Math.abs(wave) * RIPPLE_GLOW + well * 0.55 + Math.max(0, swell - 0.1) * 0.9);
        }

      // Virtual pairs: +/− blips that separate, flash and pull back together to annihilate.
      for (const p of pairs) {
        const life = p.age / PAIR_LIFE;
        const env = Math.sin(Math.PI * life) ** 2;
        const sep = (PAIR_SEP / 2) * Math.sin(Math.PI * life);
        for (const sign of [1, -1]) {
          const ci = p.i + sign * sep * p.dx, cj = p.j + sign * sep * p.dy;
          const i0 = Math.max(0, Math.floor(ci - 6)), i1 = Math.min(COLS - 1, Math.ceil(ci + 6));
          const j0 = Math.max(0, Math.floor(cj - 6)), j1 = Math.min(ROWS - 1, Math.ceil(cj + 6));
          for (let j = j0; j <= j1; j++)
            for (let i = i0; i <= i1; i++) {
              const g = env * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / PAIR_SIZE);
              const k = j * COLS + i;
              hg[k * 2] += sign * PAIR_AMP * g;
              hg[k * 2 + 1] = Math.min(1, hg[k * 2 + 1] + g * 0.4);
            }
        }
      }
    };

    const render = () => {
      compose();
      gl.bindBuffer(gl.ARRAY_BUFFER, hgBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, hg);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uIsPoint, 0);
      gl.uniform1f(uAlpha, 0.16);
      gl.drawElements(gl.LINES, idx.length, gl.UNSIGNED_SHORT, 0);
      gl.uniform1f(uIsPoint, 1);
      gl.uniform1f(uAlpha, 0.22);
      gl.uniform1f(uPointSize, 2 * dpr);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    const frame = (now: number) => {
      raf = 0;
      if (pausedRef.current || !visible) return;
      // Fixed 60 Hz simulation steps, so the field moves at the same speed on 60/120 Hz screens
      // and on slow machines (capped so a long stall doesn't fast-forward).
      acc = Math.min(acc + (now - last) / 1000, 4 / 60);
      last = now;
      while (acc >= 1 / 60) {
        step(1 / 60);
        acc -= 1 / 60;
      }
      render();
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (raf || pausedRef.current || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    kickRef.current = kick;

    // ---- Events ----
    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return pick(e.clientX - r.left, e.clientY - r.top);
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      if (!p) return void (pointer.inside = false);
      pointer.i = p.i;
      pointer.j = p.j;
      pointer.inside = true;
    };
    const onLeave = () => (pointer.inside = false);
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      const p = local(e);
      if (p) bump(p.i, p.j, CLICK_PULSE, 4); // click creates a particle
      onMove(e);
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    // Re-theme on the header toggle (<html data-theme>) and on system light/dark changes.
    const onTheme = () => {
      applyTheme();
      render();
    };
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener("change", onTheme);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(canvas);

    // Warm up so the first paint already has motion in it.
    for (let s = 0; s < 90; s++) step(1 / 60);
    resize();
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", onTheme);
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      // Free GL objects but never loseContext(): the canvas keeps the same context forever, and
      // Strict Mode's mount → cleanup → mount would otherwise remount onto a dead context.
      [xzBuf, hgBuf, idxBuf].forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_55%_at_50%_30%,var(--field-glow)_0%,var(--field-mid)_45%,var(--color-canvas)_100%)]">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
