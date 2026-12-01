/**
 * Line-art quantum illustrations used in page headers (drawn by LineArt.tsx). Each model returns, per frame, a set of 3D
 * polylines, glowing dots and labels; LineArt.tsx projects and draws them in the field's style.
 * Units: roughly −1.3..1.3 on every axis, y is up.
 */

export type V3 = [number, number, number];
/** A polyline. glow 0 = --field-line, 1 = --field-hot. fixed = not turned by the model's yaw. */
export type Seg = { pts: V3[]; glow?: number; alpha?: number; bold?: boolean; fixed?: boolean };
export type Dot = { at: V3; r: number; glow?: number; fixed?: boolean };
export type Label = { at: V3; text: string; alpha?: number; fixed?: boolean; align?: CanvasTextAlign };
export type Frame = { lines: Seg[]; dots?: Dot[]; labels?: Label[] };
export type Model = {
  /** Camera tilt (rad, + looks down from above) and how much of the box 1 world unit fills. */
  tilt: number;
  scale: number;
  yaw: number;
  frame: (t: number) => Frame;
};

const TAU = Math.PI * 2;
/** Modulo that stays in 0..n-1 for negative input too (JS % keeps the sign). */
const wrap = (i: number, n: number) => ((i % n) + n) % n;
const smooth = (a: number, b: number, v: number) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
/** Horizontal circle (xz plane) at height y. */
const ring = (y: number, r: number, n = 64, cx = 0, cz = 0): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos((i / n) * TAU), y, cz + r * Math.sin((i / n) * TAU)] as V3);
const polar = (r: number, a: number, y: number): V3 => [r * Math.cos(a), y, r * Math.sin(a)];

// ---------------------------------------------------------------------------------------------
// Dilution refrigerator — the "chandelier", shown opened up with its temperature stages.
// ---------------------------------------------------------------------------------------------
const STAGES = [
  { y: 1.3, r: 0.42, label: "300 K" },
  { y: 0.95, r: 0.78, label: "50 K" },
  { y: 0.55, r: 0.74, label: "4 K" },
  { y: 0.18, r: 0.66, label: "800 mK" },
  { y: -0.17, r: 0.58, label: "100 mK" },
  { y: -0.5, r: 0.5, label: "10 mK" },
];
const CABLES = 18;

const fridge: Model = {
  tilt: 0.2,
  scale: 0.3,
  yaw: 0.3,
  frame: (t) => {
    // Opened up: plates spread 30% apart from the middle so every stage and its label reads.
    const ys = STAGES.map((s) => s.y + (s.y - 0.25) * 0.3 - 0.08);
    const lines: Seg[] = [];
    const dots: Dot[] = [];
    const labels: Label[] = [];

    STAGES.forEach((s, i) => {
      const y = ys[i];
      lines.push({ pts: ring(y, s.r), bold: true }, { pts: ring(y - 0.035, s.r), alpha: 0.6 }, { pts: ring(y, s.r * 0.55, 48), alpha: 0.45 });
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU;
        lines.push({ pts: [polar(s.r, a, y), polar(s.r, a, y - 0.035)], alpha: 0.6 });
      }
      // Leader + temperature label on the left silhouette (fixed, so it doesn't spin away).
      labels.push({ at: [-s.r - 0.16, y, 0], text: s.label, fixed: true, align: "right" });
      lines.push({ pts: [[-s.r - 0.03, y, 0], [-s.r - 0.13, y, 0]], fixed: true, alpha: 0.9 });
    });

    // Central column (still / heat exchangers) down the middle.
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      lines.push({ pts: [polar(0.1, a, ys[0]), polar(0.1, a, ys[5])], alpha: 0.35 });
    }

    for (let i = 0; i < STAGES.length - 1; i++) {
      const top = ys[i] - 0.035, bot = ys[i + 1];
      const rUp = STAGES[i].r, rDn = STAGES[i + 1].r;
      // Support rods.
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU + 0.5;
        const r0 = i === 0 ? 0.32 : rUp * 0.86, r1 = i === 0 ? 0.32 : rDn * 0.86;
        lines.push({ pts: [polar(r0, a, top), polar(r1, a, bot)], bold: true });
      }
      if (i === 0) continue;
      // Coax lines with a service loop halfway down — the signature of the photo.
      for (let c = 0; c < CABLES; c++) {
        const a = (c / CABLES) * TAU + i * 0.17;
        const r0 = Math.min(rUp, rDn) * (0.62 + 0.12 * ((c * 7) % 3) / 2);
        const mid = (top + bot) / 2 + 0.03 * Math.sin(c * 3.1 + i);
        const loopR = 0.035 + 0.01 * ((c + i) % 3);
        const pts: V3[] = [polar(r0, a, top), polar(r0, a, mid + loopR)];
        // loop in the vertical plane that faces outward
        for (let q = 0; q <= 20; q++) {
          const th = Math.PI / 2 + (q / 20) * TAU;
          pts.push(polar(r0 + loopR * Math.cos(th), a, mid + loopR * Math.sin(th)));
        }
        pts.push(polar(r0, a, bot));
        lines.push({ pts, alpha: 0.55 });
      }
    }

    // Signals running down the lines toward the qubits.
    for (let p = 0; p < 5; p++) {
      const s = (t * 0.22 + p / 5) % 1;
      const c = (p * 5) % CABLES;
      const yy = ys[1] + (ys[5] - ys[1]) * s;
      const stage = ys.findIndex((y, i) => i > 0 && y < yy) - 1;
      const st = Math.max(1, stage);
      const r0 = Math.min(STAGES[st].r, STAGES[Math.min(5, st + 1)].r) * 0.62;
      dots.push({ at: polar(r0, (c / CABLES) * TAU + st * 0.17, yy), r: 2.2, glow: 1 });
    }

    // Under the mixing chamber: coils, shield boxes, the cold finger and the chip.
    const mxc = ys[5] - 0.035;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + Math.PI / 3;
      const pts: V3[] = [];
      for (let q = 0; q <= 240; q++) {
        const u = q / 240;
        const [cx, , cz] = polar(0.33, a, 0);
        pts.push([cx + 0.045 * Math.cos(u * 14 * TAU), mxc - u * 0.42, cz + 0.045 * Math.sin(u * 14 * TAU)]);
      }
      lines.push({ pts, alpha: 0.6 });
      // Shield box (tangential slab).
      const b = (k / 3) * TAU;
      const c: V3 = polar(0.3, b, 0), tan: V3 = [-Math.sin(b), 0, Math.cos(b)], rad: V3 = [Math.cos(b), 0, Math.sin(b)];
      const corner = (sx: number, sy: number, sz: number): V3 => [
        c[0] + tan[0] * 0.11 * sx + rad[0] * 0.05 * sz,
        mxc - 0.02 - (sy > 0 ? 0 : 0.42),
        c[2] + tan[2] * 0.11 * sx + rad[2] * 0.05 * sz,
      ];
      for (const sy of [1, -1]) lines.push({ pts: [corner(-1, sy, -1), corner(1, sy, -1), corner(1, sy, 1), corner(-1, sy, 1), corner(-1, sy, -1)] });
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lines.push({ pts: [corner(sx, 1, sz), corner(sx, -1, sz)], alpha: 0.8 });
    }
    const bottom = mxc - 0.72;
    lines.push({ pts: ring(mxc, 0.1, 32) }, { pts: ring(bottom, 0.1, 32), bold: true });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      lines.push({ pts: [polar(0.1, a, mxc), polar(0.1, a, bottom)], alpha: 0.7 });
    }
    dots.push({ at: [0, bottom - 0.02, 0], r: 3.5 + Math.sin(t * 3) * 0.6, glow: 1 });
    return { lines, dots, labels };
  },
};

// ---------------------------------------------------------------------------------------------
// Bloch sphere — one qubit's state, precessing and swinging between |0⟩ and |1⟩.
// ---------------------------------------------------------------------------------------------
const bloch = (th: number, ph: number, r = 1): V3 => [r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)];
const blochState = (t: number) => ({ th: 1.15 + 0.85 * Math.sin(t * 0.33), ph: t * 0.9 });

const blochSphere: Model = {
  tilt: 0.32,
  scale: 0.3,
  yaw: 0.55,
  frame: (t) => {
    const lines: Seg[] = [];
    for (let k = 0; k < 6; k++) {
      const ph = (k / 6) * Math.PI;
      lines.push({ pts: Array.from({ length: 97 }, (_, i) => bloch((i / 96) * TAU, ph)), alpha: 0.4 });
    }
    for (const th of [Math.PI / 6, Math.PI / 3, (2 * Math.PI) / 3, (5 * Math.PI) / 6])
      lines.push({ pts: ring(Math.cos(th), Math.sin(th), 72), alpha: 0.4 });
    lines.push({ pts: ring(0, 1, 96), bold: true, alpha: 0.9 });
    lines.push({ pts: [[0, -1.3, 0], [0, 1.3, 0]], alpha: 0.7 }, { pts: [[-1.3, 0, 0], [1.3, 0, 0]], alpha: 0.45 }, { pts: [[0, 0, -1.3], [0, 0, 1.3]], alpha: 0.45 });

    const { th, ph } = blochState(t);
    const tip = bloch(th, ph);
    // Fading trail of where the state has been.
    const N = 8, per = 12;
    for (let c = 0; c < N; c++) {
      const pts: V3[] = [];
      for (let q = 0; q <= per; q++) {
        const s = t - 4 + ((c * per + q) / (N * per)) * 4;
        const st = blochState(s);
        pts.push(bloch(st.th, st.ph));
      }
      lines.push({ pts, glow: 1, alpha: ((c + 1) / N) ** 1.5 });
    }
    lines.push({ pts: [[0, 0, 0], tip], glow: 1, bold: true });
    const foot: V3 = [tip[0], 0, tip[2]];
    lines.push({ pts: [tip, foot], alpha: 0.35, glow: 0.5 }, { pts: [[0, 0, 0], foot], alpha: 0.35, glow: 0.5 });

    return {
      lines,
      dots: [{ at: tip, r: 4, glow: 1 }, { at: [0, 0, 0], r: 1.6 }],
      labels: [
        { at: [0, 1.45, 0], text: "|0⟩", align: "center" },
        { at: [0, -1.55, 0], text: "|1⟩", align: "center" },
        { at: [tip[0] * 1.18, tip[1] * 1.18, tip[2] * 1.18], text: "|ψ⟩", align: "center" },
        { at: [1.42, 0, 0], text: "x", align: "center", alpha: 0.6 },
        { at: [0, 0, 1.42], text: "y", align: "center", alpha: 0.6 },
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// Transmon chip — 3×3 xmon qubits with meandering couplers; microwave pulses hop between them.
// ---------------------------------------------------------------------------------------------
const Q = [-0.55, 0, 0.55];
const QUBITS = Q.flatMap((z) => Q.map((x) => [x, z] as [number, number]));
const EDGES: [number, number][] = [];
for (let r = 0; r < 3; r++)
  for (let c = 0; c < 3; c++) {
    const i = r * 3 + c;
    if (c < 2) EDGES.push([i, i + 1]);
    if (r < 2) EDGES.push([i, i + 3]);
  }
const HOP_ORDER = [0, 2, 5, 9, 11, 6, 3, 1, 8, 10, 4, 7];

const xmon = (x: number, z: number, L = 0.13, w = 0.035): V3[] => {
  const p: [number, number][] = [
    [w, w], [L, w], [L, -w], [w, -w], [w, -L], [-w, -L], [-w, -w], [-L, -w], [-L, w], [-w, w], [-w, L], [w, L], [w, w],
  ];
  return p.map(([a, b]) => [x + a, 0, z + b]);
};
const meander = (a: [number, number], b: [number, number], turns = 6, amp = 0.045): V3[] => {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  const ux = dx / len, uz = dz / len;
  const s0 = 0.16, s1 = len - 0.16;
  const pts: V3[] = [[a[0] + ux * 0.13, 0, a[1] + uz * 0.13], [a[0] + ux * s0, 0, a[1] + uz * s0]];
  for (let k = 0; k <= turns * 2; k++) {
    const s = s0 + ((s1 - s0) * k) / (turns * 2);
    const side = k === 0 || k === turns * 2 ? 0 : k % 2 ? 1 : -1;
    pts.push([a[0] + ux * s - uz * amp * side, 0, a[1] + uz * s + ux * amp * side]);
  }
  pts.push([b[0] - ux * 0.13, 0, b[1] - uz * 0.13]);
  return pts;
};

const chip: Model = {
  tilt: 0.8,
  scale: 0.36,
  yaw: 0.45,
  frame: (t) => {
    const lines: Seg[] = [];
    const dots: Dot[] = [];
    const H = 1;
    const sq = (h: number, y = 0): V3[] => [[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h], [-h, y, -h]];
    lines.push({ pts: sq(H), bold: true }, { pts: sq(H, -0.07), alpha: 0.5 }, { pts: sq(0.86), alpha: 0.35 });
    for (const [x, z] of [[-H, -H], [H, -H], [H, H], [-H, H]]) lines.push({ pts: [[x, 0, z], [x, -0.07, z]], alpha: 0.5 });

    // Bond pads and wire bonds arcing off the chip.
    for (let side = 0; side < 4; side++) {
      const rot = (side * Math.PI) / 2, c = Math.cos(rot), s = Math.sin(rot);
      const R = (x: number, y: number, z: number): V3 => [x * c - z * s, y, x * s + z * c];
      for (let k = 0; k < 5; k++) {
        const z = -0.6 + k * 0.3, x = 0.93, p = 0.03;
        lines.push({ pts: [R(x - p, 0, z - p), R(x + p, 0, z - p), R(x + p, 0, z + p), R(x - p, 0, z + p), R(x - p, 0, z - p)], alpha: 0.7 });
        lines.push({ pts: Array.from({ length: 13 }, (_, q) => { const u = q / 12; return R(x + u * 0.32, Math.sin(u * Math.PI) * 0.16 - u * 0.05, z); }), alpha: 0.6 });
      }
    }

    const step = 1.3;
    const hop = Math.floor(t / step), s = wrap(t / step, 1);
    const edge = EDGES[HOP_ORDER[wrap(hop, HOP_ORDER.length)]];
    const [from, to] = hop % 2 ? [edge[1], edge[0]] : edge;
    const glowOf = (q: number) => (q === from ? 1 - smooth(0, 0.3, s) : q === to ? smooth(0.7, 1, s) : 0);

    QUBITS.forEach(([x, z], q) => {
      const g = glowOf(q);
      lines.push({ pts: xmon(x, z), bold: true, glow: g });
      lines.push({ pts: xmon(x, z, 0.19, 0.075), alpha: 0.35 });
      if (g > 0.05) dots.push({ at: [x, 0.01, z], r: 3 + 3 * g, glow: g });
    });
    EDGES.forEach(([a, b]) => lines.push({ pts: meander(QUBITS[a], QUBITS[b]), alpha: 0.7 }));
    const A = QUBITS[from], B = QUBITS[to];
    dots.push({ at: [A[0] + (B[0] - A[0]) * s, 0.01, A[1] + (B[1] - A[1]) * s], r: 2.5, glow: 1 });
    return { lines, dots };
  },
};

// ---------------------------------------------------------------------------------------------
// Ion trap — a chain of ions held by four rods; a laser addresses them one by one.
// ---------------------------------------------------------------------------------------------
const IONS = [-1, -0.71, -0.46, -0.22, 0, 0.22, 0.46, 0.71, 1].map((u) => u * 0.82);
const BEAM: V3 = (() => {
  const v: V3 = [0.25, 0.75, 0.6];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();

const ionTrap: Model = {
  tilt: 0.28,
  scale: 0.31,
  yaw: 0.5,
  frame: (t) => {
    const lines: Seg[] = [];
    const dots: Dot[] = [];
    for (const [ry, rz] of [[0.34, 0.34], [0.34, -0.34], [-0.34, 0.34], [-0.34, -0.34]]) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        const y = ry + 0.06 * Math.cos(a), z = rz + 0.06 * Math.sin(a);
        lines.push({ pts: [[-1.25, y, z], [1.25, y, z]], alpha: k % 3 ? 0.35 : 0.8 });
      }
      for (const x of [-1.25, 1.25])
        lines.push({ pts: Array.from({ length: 25 }, (_, q) => [x, ry + 0.06 * Math.cos((q / 24) * TAU), rz + 0.06 * Math.sin((q / 24) * TAU)] as V3) });
    }
    // End caps.
    for (const x of [-1.42, 1.42]) {
      for (const r of [0.12, 0.2])
        lines.push({ pts: Array.from({ length: 49 }, (_, q) => [x, r * Math.cos((q / 48) * TAU), r * Math.sin((q / 48) * TAU)] as V3), bold: r > 0.15 });
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        lines.push({ pts: [[x, 0.2 * Math.cos(a), 0.2 * Math.sin(a)], [x + Math.sign(x) * 0.12, 0.2 * Math.cos(a), 0.2 * Math.sin(a)]], alpha: 0.5 });
      }
    }
    lines.push({ pts: [[-1.6, 0, 0], [1.6, 0, 0]], alpha: 0.18 });

    const period = 1.5;
    const target = wrap(Math.floor(t / period), IONS.length);
    const u = wrap(t / period, 1);
    const beam = Math.sin(Math.PI * smooth(0.1, 0.9, u));
    const breathe = 1 + 0.025 * Math.sin(t * 2.2);
    IONS.forEach((x0, i) => {
      const x = x0 * breathe + 0.008 * Math.sin(t * 5 + i);
      const hit = i === target ? beam : 0;
      dots.push({ at: [x, 0, 0], r: 3.2 + hit * 2.5, glow: 0.45 + 0.55 * hit });
    });
    const ion: V3 = [IONS[target] * breathe, 0, 0];
    const p = (k: number): V3 => [ion[0] + BEAM[0] * k, ion[1] + BEAM[1] * k, ion[2] + BEAM[2] * k];
    if (beam > 0.02) {
      lines.push({ pts: [p(-1.7), p(1.7)], glow: 1, alpha: beam, bold: true });
      lines.push({ pts: [p(-1.7), p(1.7)], glow: 1, alpha: beam * 0.25 });
    }
    return {
      lines,
      dots,
    };
  },
};

// ---------------------------------------------------------------------------------------------
// Wavefunction — a wave packet as a rotating complex helix, with Re/Im shadows on the walls.
// ---------------------------------------------------------------------------------------------
const wave: Model = {
  tilt: 0.3,
  scale: 0.3,
  yaw: -0.32,
  frame: (t) => {
    const lines: Seg[] = [];
    const N = 320, X = 1.5, A = 0.5, W = -0.7;
    const sigma = 0.48 + 0.1 * Math.sin(t * 0.45);
    const x0 = 0.3 * Math.sin(t * 0.25);
    const samples = Array.from({ length: N + 1 }, (_, i) => {
      const x = -X + (2 * X * i) / N;
      const env = Math.exp(-((x - x0) ** 2) / (2 * sigma * sigma));
      const ph = 16 * x - 3.2 * t;
      return { x, env, re: A * env * Math.cos(ph), im: A * env * Math.sin(ph) };
    });

    // Back wall (Re) and floor (Im) frames.
    lines.push({ pts: [[-X, -A, W], [X, -A, W], [X, A, W], [-X, A, W], [-X, -A, W]], alpha: 0.22 });
    lines.push({ pts: [[-X, W, -A], [X, W, -A], [X, W, A], [-X, W, A], [-X, W, -A]], alpha: 0.22 });
    lines.push({ pts: [[-X, 0, 0], [X, 0, 0]], alpha: 0.5 });
    lines.push({ pts: samples.map((s) => [s.x, s.re, W] as V3), alpha: 0.55 });
    lines.push({ pts: samples.map((s) => [s.x, W, s.im] as V3), alpha: 0.55 });
    // |ψ|² on the floor's back edge as the probability density.
    lines.push({ pts: samples.map((s) => [s.x, W + s.env * s.env * 0.5, -A] as V3), glow: 0.5, alpha: 0.6 });

    // The helix itself, brighter where the amplitude is large, with phasor spokes.
    for (let c = 0; c < N; c += 10) {
      const part = samples.slice(c, c + 11);
      const g = part.reduce((m, s) => Math.max(m, s.env), 0);
      lines.push({ pts: part.map((s) => [s.x, s.re, s.im] as V3), glow: g, alpha: 0.35 + 0.65 * g, bold: g > 0.3 });
    }
    for (let i = 0; i <= N; i += 5) {
      const s = samples[i];
      if (s.env > 0.08) lines.push({ pts: [[s.x, 0, 0], [s.x, s.re, s.im]], alpha: 0.3 * s.env + 0.05, glow: s.env * 0.5 });
    }
    return {
      lines,
      labels: [
        { at: [-X - 0.08, A * 0.9, W], text: "Re ψ", alpha: 0.75, align: "right" },
        { at: [-X - 0.08, W, A * 0.9], text: "Im ψ", alpha: 0.75, align: "right" },
        { at: [-X - 0.08, W + 0.08, -A], text: "|ψ|²", alpha: 0.75, align: "right" },
      ],
    };
  },
};

export const ART = { fridge, bloch: blochSphere, chip, ions: ionTrap, wave } satisfies Record<string, Model>;
export type ArtKey = keyof typeof ART;
