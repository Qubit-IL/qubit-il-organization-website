"use client";

/**
 * Decorative quantum illustration: draws one of the line-art models in models.ts as glowing 3D
 * lines on a 2D canvas, in the same colors and blending as the home FieldBackdrop (--field-* tokens,
 * so it follows light/dark). Fixed camera angle and no pointer response: only the model's own motion
 * animates. Pauses off screen, shows one still frame for prefers-reduced-motion, fades in on mount.
 */

import { useEffect, useRef } from "react";
import { ART, type ArtKey, type V3 } from "./models";

const ALPHA_BINS = 8;
const CAM_DIST = 6;

const rgb = (hex: string, fallback: number[]) => {
  const h = hex.trim().replace("#", "");
  return h.length === 6 ? [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16)) : fallback;
};

export function LineArt({ art }: { art: ArtKey }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const model = ART[art];

    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const theme = { line: [18, 191, 227], hot: [154, 245, 238], text: "#959cbb", additive: true, gain: 1, font: "sans-serif" };
    const readTheme = () => {
      const cs = getComputedStyle(canvas);
      theme.line = rgb(cs.getPropertyValue("--field-line"), theme.line);
      theme.hot = rgb(cs.getPropertyValue("--field-hot"), theme.hot);
      theme.text = cs.getPropertyValue("--color-subtle").trim() || theme.text;
      theme.additive = parseFloat(cs.getPropertyValue("--field-additive")) !== 0;
      theme.gain = parseFloat(cs.getPropertyValue("--field-gain")) || 1;
      theme.font = cs.fontFamily;
    };

    let w = 0, h = 0, dpr = 1;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let t = reduced ? 6 : 0;

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!w || !h) return;
      const frame = model.frame(t);
      const cy = Math.cos(model.yaw), sy = Math.sin(model.yaw), ct = Math.cos(model.tilt), st = Math.sin(model.tilt);
      const f = model.scale * Math.min(w, h) * CAM_DIST;
      const cx = w / 2, cyScr = h / 2;

      /** → [screen x, screen y, depth 0 (back) .. 1 (front)] */
      const P = (p: V3, fixed?: boolean): [number, number, number] => {
        let [x, y, z] = p;
        if (!fixed) [x, z] = [x * cy + z * sy, -x * sy + z * cy];
        [y, z] = [y * ct - z * st, y * st + z * ct];
        const k = f / (CAM_DIST - z);
        return [cx + x * k, cyScr - y * k, Math.min(1, Math.max(0, (z + 1.3) / 2.6))];
      };

      ctx.globalCompositeOperation = theme.additive ? "lighter" : "source-over";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Bucket every segment by (glow level, width, depth-faded alpha) → a handful of strokes.
      const buckets = new Map<number, number[]>();
      for (const seg of frame.lines) {
        const g = Math.round((seg.glow ?? 0) * 2);
        const base = seg.alpha ?? 1;
        let prev = P(seg.pts[0], seg.fixed);
        for (let i = 1; i < seg.pts.length; i++) {
          const cur = P(seg.pts[i], seg.fixed);
          const depth = (prev[2] + cur[2]) / 2;
          const a = Math.round(base * (0.28 + 0.72 * depth) * ALPHA_BINS);
          if (a > 0) {
            const key = (g * 2 + (seg.bold ? 1 : 0)) * (ALPHA_BINS + 1) + a;
            let b = buckets.get(key);
            if (!b) buckets.set(key, (b = []));
            b.push(prev[0], prev[1], cur[0], cur[1]);
          }
          prev = cur;
        }
      }
      const mix = (g: number) => theme.line.map((c, i) => Math.round(c + (theme.hot[i] - c) * g)).join(",");
      const strength = theme.additive ? 0.62 : 0.55 * theme.gain;
      for (const [key, b] of buckets) {
        const a = key % (ALPHA_BINS + 1), rest = (key - a) / (ALPHA_BINS + 1);
        const bold = rest % 2 === 1, g = Math.floor(rest / 2) / 2;
        ctx.strokeStyle = `rgba(${mix(g)},${Math.min(1, (a / ALPHA_BINS) * strength * (1 + g * 0.6))})`;
        ctx.lineWidth = (bold ? 1.6 : 1) * dpr;
        ctx.beginPath();
        for (let i = 0; i < b.length; i += 4) {
          ctx.moveTo(b[i] * dpr, b[i + 1] * dpr);
          ctx.lineTo(b[i + 2] * dpr, b[i + 3] * dpr);
        }
        ctx.stroke();
      }

      for (const d of frame.dots ?? []) {
        const [x, y, depth] = P(d.at, d.fixed);
        const g = d.glow ?? 0;
        const col = mix(g);
        const r = d.r * dpr;
        const halo = ctx.createRadialGradient(x * dpr, y * dpr, 0, x * dpr, y * dpr, r * 5);
        halo.addColorStop(0, `rgba(${col},${0.45 * (0.4 + 0.6 * depth)})`);
        halo.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x * dpr, y * dpr, r * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${col},${0.6 + 0.4 * depth})`;
        ctx.beginPath();
        ctx.arc(x * dpr, y * dpr, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.font = `500 ${12 * dpr}px ${theme.font}`;
      ctx.textBaseline = "middle";
      for (const l of frame.labels ?? []) {
        const [x, y] = P(l.at, l.fixed);
        ctx.globalAlpha = l.alpha ?? 1;
        ctx.fillStyle = theme.text;
        ctx.textAlign = l.align ?? "left";
        ctx.fillText(l.text, x * dpr, y * dpr);
      }
      ctx.globalAlpha = 1;
      canvas.style.opacity = "1";
    };

    const resize = () => {
      // Capped lower than the hero: these canvases are large and partly cropped off screen.
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw();
    };

    let raf = 0, visible = true;
    const loop = (now: number) => {
      raf = 0;
      if (!visible || reduced) return;
      // rAF timestamps are the frame start, which can be a few ms before t0: never go negative.
      t = Math.max(0, (now - t0) / 1000);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && visible && !reduced) raf = requestAnimationFrame(loop);
    };

    readTheme();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onTheme = () => (readTheme(), draw());
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener("change", onTheme);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(canvas);
    resize();
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      mq.removeEventListener("change", onTheme);
    };
  }, [art]);

  return <canvas ref={ref} aria-hidden className="h-full w-full opacity-0 transition-opacity duration-700" />;
}
