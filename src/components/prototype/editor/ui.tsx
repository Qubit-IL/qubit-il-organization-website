"use client";

/**
 * PROTOTYPE (wayfinder #11) — throwaway. Shared form pieces for the editor prototype.
 * They imitate what Payload's admin gives (fields, upload, array, Lexical rich text,
 * relationship with "create new" drawer, Publish button with Schedule), themed from tokens.css.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ARTICLE_TYPES, uid,
  type ArticleType, type Author, type Block, type Img, type PubState,
} from "./data";

export type Role = "Editor" | "Author";

export const inputCls =
  "w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none";

export function Field({ label, hint, required, children, side }: {
  label: string; hint?: ReactNode; required?: boolean; children: ReactNode; side?: boolean;
}) {
  return (
    <div className={side ? "space-y-1" : "space-y-1.5"}>
      <div className="text-xs font-semibold tracking-wide text-muted uppercase">
        {label}{required && <span className="ml-0.5 text-danger">*</span>}
      </div>
      {children}
      {hint && <div className="text-xs text-subtle">{hint}</div>}
    </div>
  );
}

export function Text({ value, onChange, placeholder, big, type = "text" }: {
  value: string; onChange: (v: string) => void; placeholder?: string; big?: boolean; type?: string;
}) {
  if (big)
    return (
      <textarea
        rows={Math.max(1, Math.ceil(value.length / 38))}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.replace(/\n/g, ""))}
        className="w-full resize-none bg-transparent text-3xl leading-tight font-semibold text-ink placeholder:text-subtle focus:outline-none"
      />
    );
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={big ? "w-full bg-transparent text-3xl font-semibold text-ink placeholder:text-subtle focus:outline-none" : inputCls}
    />
  );
}

export function Area({ value, onChange, placeholder, rows = 3 }: {
  value: string; onChange: (v: string) => void; placeholder?: string; rows?: number;
}) {
  return <textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
}

export function Select({ value, onChange, options, placeholder }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder?: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
      <option value="">{placeholder ?? "Choose…"}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

/* ---------------------------------------------------------------- uploads */

const MB = 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** #9's limits: 10 MB; JPG, PNG, WebP, AVIF; photos only. */
function checkFile(f: File): string | null {
  if (f.type.startsWith("video/")) return `${f.name}: videos aren't allowed in galleries`;
  if (!OK_TYPES.includes(f.type)) return `${f.name}: use JPG, PNG, WebP or AVIF`;
  if (f.size > 10 * MB) return `${f.name}: ${(f.size / MB).toFixed(1)} MB, the limit is 10 MB`;
  return null;
}

export function ImageDrop({ value, onChange, label = "Drop an image, or click to choose", aspect = "aspect-[16/10]" }: {
  value?: Img; onChange: (v?: Img) => void; label?: string; aspect?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const take = (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    const e = checkFile(f);
    setErr(e);
    if (!e) onChange({ id: uid(), src: URL.createObjectURL(f) });
  };
  return (
    <div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => take(e.target.files)} />
      {value ? (
        <div className="group relative overflow-hidden rounded-lg border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.src} alt="" className={`${aspect} block w-full object-cover`} />
          <div className="absolute inset-x-0 bottom-0 flex gap-2 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
            <button type="button" onClick={() => input.current?.click()} className="rounded bg-white/90 px-2.5 py-1 text-xs font-medium text-black">Replace</button>
            <button type="button" onClick={() => onChange(undefined)} className="rounded bg-white/90 px-2.5 py-1 text-xs font-medium text-black">Remove</button>
          </div>
          <input
            value={value.alt ?? ""}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder="Alt text (optional)"
            className="w-full border-t border-line bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-subtle focus:outline-none"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
          className={`flex ${aspect} w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-sm transition ${over ? "border-accent bg-accent/10 text-ink" : "border-line text-subtle hover:border-line-strong"}`}
        >
          <span className="text-2xl">⤒</span>
          {label}
          <span className="text-xs">JPG, PNG, WebP or AVIF · up to 10 MB</span>
        </button>
      )}
      {err && <div className="mt-1 text-xs text-danger">{err}</div>}
    </div>
  );
}

type GalleryItem = Img & { progress?: number };

/** Bulk upload, reorder by dragging, optional caption per photo (#9). */
export function GalleryField({ items, onChange }: { items: Img[]; onChange: (v: Img[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [uploading, setUploading] = useState<GalleryItem[]>([]);
  const [drag, setDrag] = useState<number | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const latest = useRef(items);
  useEffect(() => { latest.current = items; }, [items]);

  const take = (files: FileList | null) => {
    if (!files) return;
    const errs: string[] = [];
    const fresh: GalleryItem[] = [];
    Array.from(files).forEach((f) => {
      const e = checkFile(f);
      if (e) errs.push(e);
      else fresh.push({ id: uid(), src: URL.createObjectURL(f), progress: 0 });
    });
    setErrors(errs);
    setUploading((u) => [...u, ...fresh]);
    // Fake upload progress: each file goes straight to Blob from the browser in the real thing.
    fresh.forEach((item, i) => {
      let p = 0;
      const t = setInterval(() => {
        p += 20 + Math.random() * 30;
        if (p >= 100) {
          clearInterval(t);
          setUploading((u) => u.filter((x) => x.id !== item.id));
          onChange([...latest.current, { id: item.id, src: item.src }]);
        } else setUploading((u) => u.map((x) => (x.id === item.id ? { ...x, progress: p } : x)));
      }, 180 + i * 40);
    });
  };

  const move = (from: number, to: number) => {
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <input ref={input} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      <div
        onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setOver(false); take(e.dataTransfer.files); } }}
        className={`flex items-center justify-between gap-3 rounded-lg border-2 border-dashed px-4 py-3 text-sm transition ${over ? "border-accent bg-accent/10" : "border-line"}`}
      >
        <span className="text-subtle">Drop many photos at once, or</span>
        <button type="button" onClick={() => input.current?.click()} className="rounded-md bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink hover:bg-line">Choose photos</button>
      </div>
      {errors.length > 0 && (
        <ul className="space-y-0.5 text-xs text-danger">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
      )}
      <div className="flex items-center justify-between text-xs text-subtle">
        <span>{items.length} photos{uploading.length ? ` · uploading ${uploading.length}` : ""} · drag to reorder · click a photo to caption it</span>
        {items.length > 0 && <button type="button" onClick={() => onChange([])} className="hover:text-danger">Remove all</button>}
      </div>
      <div className="grid grid-cols-4 gap-2 xl:grid-cols-6">
        {items.map((g, i) => (
          <div
            key={g.id}
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (drag !== null && drag !== i) move(drag, i); setDrag(null); }}
            className={`group relative cursor-grab overflow-hidden rounded-md border ${drag === i ? "border-accent opacity-50" : "border-line"}`}
          >
            <button type="button" onClick={() => setOpen(open === g.id ? null : g.id)} className="block w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt="" className="aspect-square w-full object-cover" />
            </button>
            <span className="absolute top-1 left-1 rounded bg-black/60 px-1.5 text-[10px] text-white">{i + 1}</span>
            {g.caption && <span className="absolute top-1 right-6 rounded bg-black/60 px-1 text-[10px] text-white">✎</span>}
            <button
              type="button"
              aria-label="Remove photo"
              onClick={() => onChange(items.filter((x) => x.id !== g.id))}
              className="absolute top-1 right-1 hidden h-5 w-5 rounded-full bg-black/70 text-xs text-white group-hover:block"
            >×</button>
            {open === g.id && (
              <input
                autoFocus
                value={g.caption ?? ""}
                onChange={(e) => onChange(items.map((x) => (x.id === g.id ? { ...x, caption: e.target.value } : x)))}
                onKeyDown={(e) => e.key === "Enter" && setOpen(null)}
                placeholder="Caption"
                className="absolute inset-x-0 bottom-0 bg-black/80 px-2 py-1 text-[11px] text-white placeholder:text-white/60 focus:outline-none"
              />
            )}
          </div>
        ))}
        {uploading.map((u) => (
          <div key={u.id} className="relative overflow-hidden rounded-md border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u.src} alt="" className="aspect-square w-full object-cover opacity-40" />
            <div className="absolute inset-x-2 bottom-2 h-1 rounded bg-black/40">
              <div className="h-1 rounded bg-accent transition-all" style={{ width: `${u.progress ?? 0}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- rich text (Lexical-like) */

const BLOCK_MENU: { type: Block["type"]; label: string; hint: string }[] = [
  { type: "paragraph", label: "Paragraph", hint: "Plain text" },
  { type: "heading", label: "Heading", hint: "Section title" },
  { type: "list", label: "Bulleted list", hint: "One item per line" },
  { type: "image", label: "Image", hint: "Upload into the text" },
  { type: "math", label: "Math", hint: "LaTeX, rendered on the page" },
];

const newBlock = (type: Block["type"]): Block =>
  type === "image" ? { id: uid(), type } : type === "math" ? { id: uid(), type, tex: "" } : { id: uid(), type, text: "" };

/** A stand-in for KaTeX: enough symbol substitution to read the sample formula. */
export function MathView({ tex, display = true }: { tex: string; display?: boolean }) {
  const out = tex
    .replace(/\\psi/g, "ψ").replace(/\\phi/g, "φ").replace(/\\alpha/g, "α").replace(/\\beta/g, "β")
    .replace(/\\rangle/g, "⟩").replace(/\\langle/g, "⟨").replace(/\\quad/g, "   ").replace(/\\,/g, " ")
    .replace(/\\sum/g, "∑").replace(/\\otimes/g, "⊗").replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)").replace(/\^2/g, "²").replace(/\^\{([^}]*)\}/g, "^$1")
    .replace(/_(\w)/g, "₍$1₎").replace(/\\hbar/g, "ħ").replace(/\\pi/g, "π").replace(/\\theta/g, "θ");
  return (
    <div className={`${display ? "py-2 text-center text-lg" : ""} font-serif text-ink italic`}>
      {tex ? out : <span className="text-subtle not-italic">Empty formula</span>}
    </div>
  );
}

export function BlockEditor({ blocks, onChange, allowMath, allowImages, placeholder }: {
  blocks: Block[]; onChange: (b: Block[]) => void; allowMath: boolean; allowImages: boolean; placeholder?: string;
}) {
  const [menuAt, setMenuAt] = useState<number | null>(null);
  const menu = BLOCK_MENU.filter((m) => (m.type !== "math" || allowMath) && (m.type !== "image" || allowImages));

  const set = (id: string, patch: Partial<Block>) =>
    onChange(blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)));
  const insert = (at: number, type: Block["type"], replace = false) => {
    const next = [...blocks];
    next.splice(at, replace ? 1 : 0, newBlock(type));
    onChange(next);
    setMenuAt(null);
  };
  const remove = (id: string) => onChange(blocks.length > 1 ? blocks.filter((b) => b.id !== id) : [newBlock("paragraph")]);

  const Menu = ({ at, replace }: { at: number; replace?: boolean }) => (
    <div className="absolute left-0 z-20 mt-1 w-64 overflow-hidden rounded-lg border border-line bg-surface shadow-xl">
      {menu.map((m) => (
        <button key={m.type} type="button" onMouseDown={(e) => { e.preventDefault(); insert(at, m.type, replace); }} className="flex w-full items-baseline justify-between px-3 py-2 text-left text-sm text-ink hover:bg-surface-2">
          {m.label}<span className="text-xs text-subtle">{m.hint}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="rounded-lg border border-line bg-canvas px-2 py-3">
      {blocks.map((b, i) => (
        <div key={b.id} className="group relative pl-8">
          <div className="absolute top-1 left-0 flex flex-col opacity-0 transition group-hover:opacity-100">
            <button type="button" title="Add a block below" onClick={() => setMenuAt(menuAt === i + 1 ? null : i + 1)} className="h-6 w-6 rounded text-subtle hover:bg-surface-2 hover:text-ink">+</button>
            <button type="button" title="Delete block" onClick={() => remove(b.id)} className="h-6 w-6 rounded text-xs text-subtle hover:bg-surface-2 hover:text-danger">⌫</button>
          </div>

          {b.type === "paragraph" && (
            <div className="relative">
              <textarea
                rows={Math.max(1, Math.ceil(b.text.length / 90))}
                value={b.text}
                placeholder={i === 0 && blocks.length === 1 ? placeholder ?? "Start writing, or type / for blocks" : "Type / for blocks"}
                onChange={(e) => {
                  if (e.target.value === "/") { setMenuAt(-(i + 1)); set(b.id, { text: "" }); return; }
                  set(b.id, { text: e.target.value });
                }}
                className="w-full resize-none bg-transparent py-1 text-[15px] leading-relaxed text-ink placeholder:text-subtle/60 focus:outline-none"
              />
              {menuAt === -(i + 1) && <Menu at={i} replace />}
            </div>
          )}
          {b.type === "heading" && (
            <input value={b.text} placeholder="Heading" onChange={(e) => set(b.id, { text: e.target.value })} className="w-full bg-transparent py-1 text-xl font-semibold text-ink placeholder:text-subtle/60 focus:outline-none" />
          )}
          {b.type === "list" && (
            <textarea
              rows={Math.max(2, b.text.split("\n").length)}
              value={b.text}
              placeholder="One item per line"
              onChange={(e) => set(b.id, { text: e.target.value })}
              className="w-full resize-none border-l-2 border-line bg-transparent py-1 pl-3 text-[15px] text-ink placeholder:text-subtle/60 focus:outline-none"
            />
          )}
          {b.type === "image" && (
            <div className="my-2 max-w-xl">
              <ImageDrop value={b.img} onChange={(img) => set(b.id, { img })} label="Drop an image into the text" aspect="aspect-[16/9]" />
              {b.img && (
                <input value={b.img.caption ?? ""} onChange={(e) => set(b.id, { img: { ...b.img!, caption: e.target.value } })} placeholder="Caption (optional)" className="mt-1 w-full bg-transparent text-center text-xs text-muted placeholder:text-subtle/60 focus:outline-none" />
              )}
            </div>
          )}
          {b.type === "math" && (
            <div className="my-2 rounded-md border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line px-3 py-1 text-[11px] text-subtle">
                <span>Math block · LaTeX</span><span>renders with KaTeX on the site</span>
              </div>
              <input value={b.tex} onChange={(e) => set(b.id, { tex: e.target.value })} placeholder="e.g. |\psi\rangle = \alpha|0\rangle + \beta|1\rangle" className="w-full bg-transparent px-3 py-2 font-mono text-xs text-ink placeholder:text-subtle/60 focus:outline-none" />
              <div className="border-t border-line"><MathView tex={b.tex} /></div>
            </div>
          )}

          {menuAt === i + 1 && <div className="relative h-0"><Menu at={i + 1} /></div>}
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Article Type */

export function TypePicker({ value, onChange, role, style }: {
  value?: ArticleType; onChange: (t: ArticleType) => void; role: Role; style: "select" | "pills" | "cards";
}) {
  const locked = (official: boolean) => official && role === "Author";
  if (style === "select")
    return (
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value as ArticleType)} className={inputCls}>
        <option value="" disabled>Choose a type…</option>
        {ARTICLE_TYPES.map((t) => (
          <option key={t.key} value={t.key} disabled={locked(t.official)}>{t.key}{t.official ? " (official)" : ""}</option>
        ))}
      </select>
    );
  if (style === "pills")
    return (
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-canvas p-1">
        {ARTICLE_TYPES.map((t) => (
          <button
            key={t.key}
            type="button"
            disabled={locked(t.official)}
            onClick={() => onChange(t.key)}
            title={locked(t.official) ? "Only Editors publish official types" : t.hint}
            className={`rounded-md px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-35 ${value === t.key ? "bg-accent text-accent-ink" : "text-muted hover:bg-surface-2"}`}
          >{t.key}</button>
        ))}
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-2">
      {ARTICLE_TYPES.map((t) => (
        <button
          key={t.key}
          type="button"
          disabled={locked(t.official)}
          onClick={() => onChange(t.key)}
          className={`rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-35 ${value === t.key ? "border-accent bg-accent/10" : "border-line hover:border-line-strong"}`}
        >
          <div className="flex items-center justify-between text-sm font-medium text-ink">
            {t.key}
            {t.official && <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] text-subtle">Official</span>}
          </div>
          <div className="mt-0.5 text-xs text-subtle">{locked(t.official) ? "Editors only" : t.hint}</div>
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Author profile picker */

const initials = (s: string) => s.replace(/^(Dr\.|Prof\.)\s*/, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("");

export function Avatar({ a, size = 28 }: { a?: Author; size?: number }) {
  return (
    <span style={{ width: size, height: size }} className="inline-flex shrink-0 items-center justify-center rounded-full bg-highlight text-[11px] font-semibold text-white">
      {a ? initials(a.name) : "Q"}
    </span>
  );
}

export function AuthorPicker({ authors, setAuthors, value, onChange, role }: {
  authors: Author[]; setAuthors: (a: Author[]) => void; value?: string; onChange: (id?: string) => void; role: Role;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<Author | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const current = authors.find((a) => a.id === value);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (role === "Author")
    return (
      <div className="flex items-center gap-2 rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink">
        <Avatar a={current} />{current?.name ?? "Your profile"}
        <span className="ml-auto text-xs text-subtle">Authors always write as themselves</span>
      </div>
    );

  const hits = authors.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} className={`${inputCls} flex items-center gap-2 text-left`}>
        <Avatar a={current} />
        <span className="flex-1">{current?.name ?? "Qubit-IL (no author)"}</span>
        {current && !current.account && <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] text-subtle">no account</span>}
        <span className="text-subtle">▾</span>
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-lg border border-line bg-surface shadow-xl">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search or type a new name…" className="w-full border-b border-line bg-transparent px-3 py-2 text-sm text-ink placeholder:text-subtle focus:outline-none" />
          <div className="max-h-64 overflow-auto">
            {!q && (
              <button type="button" onClick={() => { onChange(undefined); setOpen(false); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-surface-2">
                <Avatar /> Qubit-IL <span className="text-xs text-subtle">no author on the byline</span>
              </button>
            )}
            {hits.map((a) => (
              <button key={a.id} type="button" onClick={() => { onChange(a.id); setOpen(false); setQ(""); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-surface-2">
                <Avatar a={a} />{a.name}
                <span className="ml-auto text-[10px] text-subtle">{a.account ? `account: ${a.account}` : "no account"}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => { setDrawer({ id: uid(), name: q }); setOpen(false); }}
            className="w-full border-t border-line px-3 py-2 text-left text-sm font-medium text-accent hover:bg-surface-2"
          >+ Create profile{q ? ` “${q}”` : "…"}</button>
        </div>
      )}

      {drawer && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-black/50" onClick={() => setDrawer(null)}>
          <div onClick={(e) => e.stopPropagation()} className="flex h-full w-[440px] flex-col border-l border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-ink">New Author profile</h3>
              <button type="button" onClick={() => setDrawer(null)} className="text-subtle hover:text-ink">✕</button>
            </div>
            <p className="mt-1 text-xs text-subtle">A byline with a public page. It needs no account: the Admin can link one later if this person should log in.</p>
            <div className="mt-5 space-y-4">
              <Field label="Name" required><Text value={drawer.name} onChange={(name) => setDrawer({ ...drawer, name })} placeholder="e.g. Dr. Dana Levi" /></Field>
              <Field label="Photo"><ImageDrop value={drawer.photo ? { id: "p", src: drawer.photo } : undefined} onChange={(i) => setDrawer({ ...drawer, photo: i?.src })} aspect="aspect-square w-32" label="Photo" /></Field>
              <Field label="Bio"><Area value={drawer.bio ?? ""} onChange={(bio) => setDrawer({ ...drawer, bio })} placeholder="One or two lines: role, institution" /></Field>
              <Field label="LinkedIn"><Text value="" onChange={() => {}} placeholder="https://linkedin.com/in/…" /></Field>
            </div>
            <div className="mt-auto flex justify-end gap-2 pt-6">
              <button type="button" onClick={() => setDrawer(null)} className="rounded-md px-3 py-2 text-sm text-muted hover:bg-surface-2">Cancel</button>
              <button
                type="button"
                disabled={!drawer.name.trim()}
                onClick={() => { setAuthors([...authors, drawer]); onChange(drawer.id); setDrawer(null); setQ(""); }}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-ink disabled:opacity-40"
              >Save and use</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- drafts, autosave, publish */

/** Imitates Payload drafts + autosave: every change saves a draft a moment later. */
export function useAutosave(doc: unknown, setPub: (f: (p: PubState) => PubState) => void) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [at, setAt] = useState<Date | null>(null);
  const initial = useRef(doc);
  useEffect(() => {
    if (doc === initial.current) return;
    setStatus("saving");
    setPub((p) => (p.kind === "published" ? { kind: "published", changed: true } : p));
    const t = setTimeout(() => { setStatus("saved"); setAt(new Date()); }, 700);
    return () => clearTimeout(t);
  }, [doc, setPub]);
  return status === "saving" ? "Saving draft…" : status === "saved" && at ? `Draft saved ${at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : "No changes yet";
}

export function StatusChip({ pub }: { pub: PubState }) {
  const [label, cls] =
    pub.kind === "draft" ? ["Draft", "bg-surface-2 text-muted"]
    : pub.kind === "scheduled" ? [`Scheduled · ${fmt(pub.at)}`, "bg-highlight text-white"]
    : pub.kind === "takenDown" ? ["Taken down", "bg-danger/20 text-danger"]
    : pub.changed ? ["Published · unpublished changes", "bg-accent/15 text-accent"]
    : ["Published", "bg-accent text-accent-ink"];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>{label}</span>;
}

export const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function ScheduleForm({ onSchedule, onCancel, compact }: { onSchedule: (at: string) => void; onCancel?: () => void; compact?: boolean }) {
  const [at, setAt] = useState("2026-12-10T09:00");
  return (
    <div className="space-y-3">
      <input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} className={inputCls} />
      <p className="text-xs text-subtle">Goes live within about 30 minutes after this time (the check runs every 15 minutes, on Vercel Hobby).</p>
      <div className={`flex gap-2 ${compact ? "" : "justify-end"}`}>
        {onCancel && <button type="button" onClick={onCancel} className="rounded-md px-3 py-1.5 text-sm text-muted hover:bg-surface-2">Cancel</button>}
        <button type="button" onClick={() => onSchedule(at)} className="rounded-md bg-highlight px-3 py-1.5 text-sm font-medium text-white">Schedule</button>
      </div>
    </div>
  );
}

/**
 * Payload's document controls: Preview, and a Publish button whose ▾ menu holds Schedule
 * (that's where `schedulePublish` puts it by default), Unpublish and Take down.
 */
export function PublishButton({ pub, setPub, role, onPreview, isArticle, scheduleInMenu = true }: {
  pub: PubState; setPub: (p: PubState) => void; role: Role; onPreview?: () => void; isArticle: boolean; scheduleInMenu?: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const [sched, setSched] = useState(false);
  const label = pub.kind === "published" ? (pub.changed ? "Publish changes" : "Published") : "Publish now";
  return (
    <div className="relative flex items-center gap-2">
      {onPreview && (
        <button type="button" onClick={onPreview} className="rounded-md border border-line px-3 py-1.5 text-sm text-ink hover:bg-surface-2">Preview ↗</button>
      )}
      <div className="flex">
        <button
          type="button"
          disabled={pub.kind === "published" && !pub.changed || pub.kind === "takenDown" && role === "Author"}
          onClick={() => setPub({ kind: "published", changed: false })}
          className="rounded-l-md bg-accent px-4 py-1.5 text-sm font-semibold text-accent-ink disabled:opacity-50"
        >{label}</button>
        <button type="button" onClick={() => setMenu(!menu)} className="rounded-r-md border-l border-accent-ink/20 bg-accent px-2 text-accent-ink">▾</button>
      </div>
      {menu && (
        <div className="absolute top-full right-0 z-40 mt-1 w-56 overflow-hidden rounded-lg border border-line bg-surface text-sm shadow-xl">
          {scheduleInMenu && pub.kind !== "published" && (
            <button type="button" onClick={() => { setSched(true); setMenu(false); }} className="block w-full px-3 py-2 text-left text-ink hover:bg-surface-2">Schedule publish…</button>
          )}
          {pub.kind === "scheduled" && (
            <button type="button" onClick={() => { setPub({ kind: "draft" }); setMenu(false); }} className="block w-full px-3 py-2 text-left text-ink hover:bg-surface-2">Cancel schedule</button>
          )}
          {pub.kind === "published" && (
            <button type="button" onClick={() => { setPub({ kind: "draft" }); setMenu(false); }} className="block w-full px-3 py-2 text-left text-ink hover:bg-surface-2">Unpublish (back to draft)</button>
          )}
          {isArticle && role === "Editor" && pub.kind !== "takenDown" && (
            <button type="button" onClick={() => { setPub({ kind: "takenDown" }); setMenu(false); }} className="block w-full px-3 py-2 text-left text-danger hover:bg-surface-2">Take down</button>
          )}
          <div className="border-t border-line px-3 py-2 text-xs text-subtle">Versions: see every saved draft</div>
        </div>
      )}
      {sched && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50" onClick={() => setSched(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-96 rounded-xl border border-line bg-surface p-5 shadow-2xl">
            <h3 className="mb-3 font-semibold text-ink">Schedule publish</h3>
            <ScheduleForm onCancel={() => setSched(false)} onSchedule={(at) => { setPub({ kind: "scheduled", at }); setSched(false); }} />
          </div>
        </div>
      )}
    </div>
  );
}
