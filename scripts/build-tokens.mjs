#!/usr/bin/env node
/**
 * Builds the site's design tokens from the W3C DTCG source files in /tokens.
 *
 *   node scripts/build-tokens.mjs          write src/app/tokens.css, src/design/tokens.ts and the /admin
 *                                          theme, src/app/(payload)/admin-theme.css
 *   node scripts/build-tokens.mjs --check  fail if those files are stale, a color's hex and
 *                                          components disagree, or a required contrast pair
 *                                          misses WCAG 2.2 AA
 *
 * The resolver (tokens/qubit-il.resolver.json) lists the files and how they stack:
 * primitives → dark base → theme (light/dark) → surface (none/dark/highlight/highlight-soft).
 * Edit the JSON, never the generated files.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { adminThemeCss } from "./admin-theme.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokensDir = join(root, "tokens");
const OUT_CSS = join(root, "src/app/tokens.css");
const OUT_TS = join(root, "src/design/tokens.ts");
const OUT_ADMIN = join(root, "src/app/(payload)/admin-theme.css");
const check = process.argv.includes("--check");
const problems = [];

/* ---------- Load and merge ---------- */

const readJson = (file) => JSON.parse(readFileSync(join(tokensDir, file), "utf8"));
const resolver = readJson("qubit-il.resolver.json");

/** Flattens a DTCG group into { "color.canvas": { $type, $value, $description } }, inheriting $type. */
function flatten(node, path = [], inherited) {
  const out = {};
  const type = node.$type ?? inherited;
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || typeof child !== "object" || child === null) continue;
    const p = [...path, key];
    if ("$value" in child) out[p.join(".")] = { ...child, $type: child.$type ?? type };
    else Object.assign(out, flatten(child, p, type));
  }
  return out;
}

const sourcesOf = (refs) =>
  refs.map((r) => {
    if (!r.$ref) return flatten(r);
    if (r.$ref.startsWith("#/sets/")) return sourcesOf(resolver.sets[r.$ref.slice(7)].sources).reduce(merge, {});
    return flatten(readJson(r.$ref));
  });
const merge = (a, b) => ({ ...a, ...b });

/** Tokens for one combination of modifier contexts, following resolutionOrder. */
function resolveSet(selection) {
  let tokens = {};
  for (const step of resolver.resolutionOrder) {
    const [, kind, name] = step.$ref.split("/");
    if (kind === "sets") tokens = merge(tokens, sourcesOf(resolver.sets[name].sources).reduce(merge, {}));
    else {
      const mod = resolver.modifiers[name];
      const ctx = selection[name] ?? mod.default;
      tokens = merge(tokens, sourcesOf(mod.contexts[ctx]).reduce(merge, {}));
    }
  }
  return tokens;
}

/** Follows {alias} references to a concrete value. */
function valueOf(tokens, path, seen = []) {
  const t = tokens[path];
  if (!t) throw new Error(`Unknown token {${path}}${seen.length ? ` (via ${seen.join(" → ")})` : ""}`);
  if (seen.includes(path)) throw new Error(`Circular alias: ${[...seen, path].join(" → ")}`);
  const v = t.$value;
  if (typeof v === "string" && /^\{.+\}$/.test(v)) return valueOf(tokens, v.slice(1, -1), [...seen, path]);
  return { type: t.$type, value: v };
}

/* ---------- Values ---------- */

const rgb255 = (c) => c.components.map((x) => Math.round(x * 255));
function cssValue({ type, value }) {
  if (type === "color") {
    if (value.alpha === undefined || value.alpha === 1) return value.hex;
    return `rgb(${rgb255(value).join(" ")} / ${value.alpha})`;
  }
  if (type === "dimension") return `${value.value}${value.unit}`;
  if (type === "fontFamily") return value.map((f) => (f === "Inter" ? `var(--font-inter), "Inter"` : f)).join(", ");
  return String(value);
}

function checkColor(path, value) {
  const fromHex = [1, 3, 5].map((i) => parseInt(value.hex.slice(i, i + 2), 16));
  if (rgb255(value).some((x, i) => Math.abs(x - fromHex[i]) > 1))
    problems.push(
      `${path}: components ${JSON.stringify(value.components)} do not match ${value.hex}; use ${JSON.stringify(
        fromHex.map((x) => +(x / 255).toFixed(4)),
      )}`,
    );
}

/* ---------- Contexts ---------- */

const contexts = {
  dark: resolveSet({ theme: "dark", surface: "none" }),
  light: resolveSet({ theme: "light", surface: "none" }),
  "surface-dark": resolveSet({ theme: "dark", surface: "dark" }),
  "surface-highlight": resolveSet({ theme: "dark", surface: "highlight" }),
  "surface-highlight-soft": resolveSet({ theme: "dark", surface: "highlight-soft" }),
};

const semanticPaths = (tokens, prefix) => Object.keys(tokens).filter((p) => p.startsWith(prefix + "."));
const resolved = (ctx) =>
  Object.fromEntries(Object.keys(contexts[ctx]).map((p) => [p, valueOf(contexts[ctx], p)]));
const all = Object.fromEntries(Object.keys(contexts).map((c) => [c, resolved(c)]));

for (const [path, v] of Object.entries(all.dark)) if (v.type === "color") checkColor(path, v.value);
for (const ctx of Object.keys(contexts))
  for (const [path, v] of Object.entries(all[ctx])) if (v.type === "color") checkColor(`${ctx}:${path}`, v.value);

/* CSS variable name for a token path */
const cssVar = (path) => {
  if (path.startsWith("color.")) return `--color-${path.slice(6)}`;
  if (path.startsWith("field.")) return `--field-${path.slice(6)}`;
  if (path.startsWith("radius.")) return `--radius-${path.slice(7)}`;
  if (path.startsWith("font.")) return `--font-${path.slice(5)}`;
  return null;
};

/** Declarations for the paths a context's own source files set (its diff against the base). */
function declarations(ctx, paths) {
  return paths.map((p) => `  ${cssVar(p)}: ${cssValue(all[ctx][p])};`).join("\n");
}
const ownPaths = (refs) => [...new Set(sourcesOf(refs).flatMap((t) => Object.keys(t)))];
const light = ownPaths(resolver.modifiers.theme.contexts.light);
const indent = (s) => s.replace(/^/gm, "  ");

const themePaths = [...semanticPaths(all.dark, "color"), ...semanticPaths(all.dark, "radius"), ...semanticPaths(all.dark, "font")];
const fieldPaths = semanticPaths(all.dark, "field");
const surfaceCtx = resolver.modifiers.surface.contexts;

const css = `/*
 * GENERATED by scripts/build-tokens.mjs from /tokens/*.tokens.json. Do not edit by hand:
 * change the JSON and run \`npm run tokens\`.
 */

/* Dark is the default theme. "--color-*: initial" removes Tailwind's stock palette, so only brand colors exist. */
@theme {
  --color-*: initial;
${declarations("dark", themePaths)}
}

:root {
  color-scheme: dark;
${declarations("dark", fieldPaths)}
}

/* Light: follows the system setting unless the header toggle forces a theme. */
@media (prefers-color-scheme: light) {
  :root:not([data-theme="dark"]) {
    color-scheme: light;
${indent(declarations("light", light))}
  }
}

:root[data-theme="light"] {
  color-scheme: light;
${declarations("light", light)}
}

/* Surfaces: sections that look the same in both themes. */
.theme-dark,
.theme-highlight {
  color-scheme: dark;
${declarations("surface-dark", ownPaths(surfaceCtx.dark))}
  color: var(--color-ink);
}

.theme-highlight {
${declarations("surface-highlight", ownPaths(surfaceCtx.highlight.slice(-1)))}
}

.theme-highlight-soft {
  color-scheme: light;
${declarations("surface-highlight-soft", ownPaths(surfaceCtx["highlight-soft"]))}
  color: var(--color-ink);
}
`;

/* ---------- TypeScript ---------- */

const jsValue = (v) => (v.type === "color" ? cssValue(v) : v.type === "number" ? v.value : cssValue(v));
function nest(entries) {
  const out = {};
  for (const [path, v] of entries) {
    const keys = path.split(".");
    let o = out;
    for (const k of keys.slice(0, -1)) o = o[k] ??= {};
    o[keys.at(-1)] = jsValue(v);
  }
  return out;
}
const pick = (ctx, prefixes) =>
  nest(Object.entries(all[ctx]).filter(([p]) => prefixes.some((x) => p.startsWith(x + "."))));
const surfaceRoles = (ctx) => nest(Object.entries(all[ctx]).filter(([p]) => p.startsWith("color.")).map(([p, v]) => [p.slice(6), v]));

const tsData = {
  palette: pick("dark", ["palette"]).palette,
  radius: pick("dark", ["radius"]).radius,
  font: { sans: all.dark["font.sans"].value },
  themes: { dark: surfaceRoles("dark"), light: surfaceRoles("light") },
  surfaces: {
    dark: surfaceRoles("surface-dark"),
    highlight: surfaceRoles("surface-highlight"),
    "highlight-soft": surfaceRoles("surface-highlight-soft"),
  },
  field: { dark: pick("dark", ["field"]).field, light: pick("light", ["field"]).field },
};

const ts = `/*
 * GENERATED by scripts/build-tokens.mjs from /tokens/*.tokens.json. Do not edit by hand:
 * change the JSON and run \`npm run tokens\`.
 *
 * Use these for anything that can't read CSS variables: OG/social images, canvas/WebGL, SVG exports.
 * In components, prefer the Tailwind classes (bg-canvas, text-muted, …).
 */
export const tokens = ${JSON.stringify(tsData, null, 2)} as const;

export type ThemeName = keyof typeof tokens.themes;
export type ColorRole = keyof typeof tokens.themes.dark;
`;

/* ---------- Contrast (WCAG 2.2 AA) ---------- */

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const TEXT = ["ink", "muted", "subtle", "accent"];
const rules = [
  // [context, foregrounds, backgrounds, minimum]
  ...["dark", "light"].flatMap((c) => [
    [c, [...TEXT, "danger"], ["canvas", "surface", "surface-2"], 4.5],
    [c, ["accent-ink"], ["accent", "accent-hover"], 4.5],
    [c, ["line-strong"], ["canvas", "surface"], 3],
  ]),
  ["surface-dark", TEXT, ["canvas", "surface", "panel"], 4.5],
  ["surface-dark", ["accent-ink"], ["accent", "accent-hover"], 4.5],
  ["surface-highlight", TEXT, ["highlight"], 4.5],
  ["surface-highlight", ["accent-ink"], ["accent", "accent-hover"], 4.5],
  ["surface-highlight-soft", TEXT, ["highlight-soft"], 4.5],
];
const contrastReport = [];
for (const [ctx, fgs, bgs, min] of rules)
  for (const fg of fgs)
    for (const bg of bgs) {
      const f = all[ctx][`color.${fg}`].value;
      const b = all[ctx][`color.${bg}`].value;
      const r = ratio(f.hex, b.hex);
      const ok = r >= min;
      contrastReport.push(`${ok ? "ok  " : "FAIL"} ${ctx.padEnd(23)} ${fg.padEnd(12)} on ${bg.padEnd(15)} ${r.toFixed(2)} (min ${min})`);
      if (!ok) problems.push(`Contrast: ${ctx} ${fg} on ${bg} is ${r.toFixed(2)}:1, needs ${min}:1`);
    }

/* ---------- Write or check ---------- */

const outputs = [
  [OUT_CSS, css],
  [OUT_TS, ts],
  [OUT_ADMIN, adminThemeCss(all, cssValue)],
];
if (check) {
  for (const [file, content] of outputs) {
    let current = "";
    try {
      current = readFileSync(file, "utf8");
    } catch {}
    if (current !== content) problems.push(`${file.replace(root + "/", "")} is out of date: run npm run tokens`);
  }
} else {
  for (const [file, content] of outputs) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
}

if (process.argv.includes("--verbose")) console.log(contrastReport.join("\n"));
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(check ? `Tokens OK (${contrastReport.length} contrast pairs pass AA)` : `Wrote ${outputs.map(([f]) => f.replace(root + "/", "")).join(", ")}`);
