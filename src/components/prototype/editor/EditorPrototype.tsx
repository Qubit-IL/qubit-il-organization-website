"use client";

/**
 * PROTOTYPE (wayfinder #11) — throwaway. Lives on branch prototype/editor-experience only.
 *
 * Question: how should creating an Event or Article feel for an Editor in Payload's /admin,
 * and how do Editors set a Program's Application window?
 *
 * Three layouts of the same edit screen, switchable with ?variant= (← / → keys):
 *   A  Sidebar     Payload's default: fields in a column, status/publish/meta fields in a right sidebar,
 *                  edit-only Preview opens the page in an overlay. Schedule sits in the Publish ▾ menu.
 *   B  Live        Side-by-side: the form on the left, the page updating as you type on the right.
 *   C  Tabs        Content / Media / Details / Publishing tabs; scheduling is a visible field in Publishing.
 * ?doc= picks the screen: event, article, windows. Nothing is saved: reload to reset.
 */

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PrototypeSwitcher } from "@/components/ui/PrototypeSwitcher";
import {
  BLANK_ARTICLE, BLANK_EVENT, VARIANTS, EVENT_KINDS, EVENT_ROLES, SEED_AUTHORS, TODAY,
  seedArticle, seedEvent, seedWindows, slugify,
  type ArticleDoc, type Author, type EventDoc, type PubState, type WindowRow,
} from "./data";
import { ArticlePreview, EventPreview } from "./previews";
import {
  Area, AuthorPicker, BlockEditor, Field, GalleryField, ImageDrop, PublishButton, ScheduleForm,
  Select, StatusChip, Text, TypePicker, fmt, inputCls, useAutosave, type Role,
} from "./ui";


type Doc = "event" | "article" | "windows";

export function EditorPrototype({ variant, doc }: { variant: string; doc: Doc }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const go = (d: Doc) => {
    const p = new URLSearchParams(params.toString());
    p.set("doc", d);
    router.replace(`${pathname}?${p}`, { scroll: false });
  };

  const [role, setRole] = useState<Role>("Editor");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [math, setMath] = useState(true);
  const [event, setEvent] = useState<EventDoc>(seedEvent);
  const [article, setArticle] = useState<ArticleDoc>(seedArticle);
  const [authors, setAuthors] = useState<Author[]>(SEED_AUTHORS);
  const [eventPub, setEventPub] = useState<PubState>({ kind: "draft" });
  const [articlePub, setArticlePub] = useState<PubState>({ kind: "draft" });
  const [windows, setWindows] = useState<WindowRow[]>(seedWindows);

  // The site's own theme switch: tokens.css reads data-theme on <html>.
  useEffect(() => {
    const el = document.documentElement;
    const before = el.dataset.theme;
    el.dataset.theme = theme;
    return () => { if (before) el.dataset.theme = before; else delete el.dataset.theme; };
  }, [theme]);

  // An Author writes as themselves, and only non-official Types.
  const effArticle = role === "Author" ? { ...article, authorId: "a5" } : article;

  const nav: { label: string; doc?: Doc; count?: number }[] = [
    { label: "Articles", doc: "article", count: 16 },
    { label: "Events", doc: "event", count: 21 },
    { label: "Author profiles", count: authors.length },
    { label: "Jobs", count: 9 },
    { label: "Companies", count: 38 },
    { label: "Team Members", count: 14 },
    { label: "Submissions", count: 3 },
    { label: "Media", count: 412 },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex bg-canvas font-sans text-ink">
      <aside className="flex w-56 shrink-0 flex-col border-r border-line bg-surface">
        <div className="flex items-center gap-2 px-5 py-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-sm font-bold text-accent-ink">Q</span>
          <span className="text-sm font-semibold">Qubit-IL admin</span>
        </div>
        <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-subtle uppercase">Collections</div>
        {nav.map((n) => (
          <button
            key={n.label}
            type="button"
            disabled={!n.doc}
            onClick={() => n.doc && go(n.doc)}
            className={`mx-2 flex items-center justify-between rounded-md px-3 py-1.5 text-left text-sm disabled:cursor-default disabled:opacity-45 ${doc === n.doc ? "bg-surface-2 font-medium text-ink" : "text-muted hover:bg-surface-2"}`}
          >{n.label}<span className="text-xs text-subtle">{n.count}</span></button>
        ))}
        <div className="px-3 pt-5 pb-1 text-[11px] font-semibold tracking-wider text-subtle uppercase">Settings</div>
        <button type="button" onClick={() => go("windows")} className={`mx-2 rounded-md px-3 py-1.5 text-left text-sm ${doc === "windows" ? "bg-surface-2 font-medium text-ink" : "text-muted hover:bg-surface-2"}`}>Application windows</button>

        <div className="mt-auto space-y-3 border-t border-line p-4 text-xs">
          <div className="font-semibold tracking-wider text-subtle uppercase">Prototype controls</div>
          <Toggle label="Signed in as" value={role} options={["Editor", "Author"]} onChange={(v) => setRole(v as Role)} />
          <Toggle label="Admin theme" value={theme} options={["dark", "light"]} onChange={(v) => setTheme(v as "dark" | "light")} />
          <Toggle label="Math block" value={math ? "on" : "off"} options={["on", "off"]} onChange={(v) => setMath(v === "on")} />
          <button
            type="button"
            onClick={() => {
              if (doc === "event") { setEvent(BLANK_EVENT()); setEventPub({ kind: "draft" }); }
              if (doc === "article") { setArticle(BLANK_ARTICLE()); setArticlePub({ kind: "draft" }); }
            }}
            className="w-full rounded-md border border-line py-1.5 text-muted hover:bg-surface-2"
          >Start a blank one</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {doc === "windows" ? (
          <WindowsScreen rows={windows} setRows={setWindows} />
        ) : doc === "event" ? (
          <EventEditor variant={variant} doc={event} setDoc={setEvent} pub={eventPub} setPub={setEventPub} role={role} />
        ) : (
          <ArticleEditor
            variant={variant} doc={effArticle} setDoc={setArticle} pub={articlePub} setPub={setArticlePub}
            role={role} authors={authors} setAuthors={setAuthors} math={math}
          />
        )}
      </div>

      <PrototypeSwitcher variants={VARIANTS} current={variant} />
    </div>
  );
}

function Toggle({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-subtle">{label}</span>
      <div className="flex rounded-md border border-line p-0.5">
        {options.map((o) => (
          <button key={o} type="button" onClick={() => onChange(o)} className={`rounded px-2 py-0.5 ${value === o ? "bg-surface-2 text-ink" : "text-subtle"}`}>{o}</button>
        ))}
      </div>
    </div>
  );
}

/* ================================================================ shared frames */

function Crumbs({ kind, title }: { kind: string; title: string }) {
  return <div className="truncate text-xs text-subtle">{kind} / <span className="text-muted">{title || "Untitled"}</span></div>;
}

/** Edit-only Preview (#9): the unpublished page, only for people who can edit the record. */
function PreviewOverlay({ children, url, onClose }: { children: ReactNode; url: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-canvas">
      <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2 text-sm">
        <span className="rounded bg-highlight px-2 py-0.5 text-xs font-medium text-white">Preview</span>
        <span className="font-mono text-xs text-subtle">{url}</span>
        <span className="text-xs text-subtle">· draft, visible only to people who can edit it</span>
        <button type="button" onClick={onClose} className="ml-auto rounded-md border border-line px-3 py-1 text-ink hover:bg-surface-2">Back to editing</button>
      </div>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  );
}

function LivePane({ children, url }: { children: ReactNode; url: string }) {
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");
  return (
    <div className="flex h-full flex-col bg-surface-2/40">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2 text-xs">
        <span className="h-2 w-2 rounded-full bg-accent" /> <span className="text-subtle">Live preview</span>
        <span className="truncate font-mono text-subtle">{url}</span>
        <div className="ml-auto flex rounded-md border border-line p-0.5">
          {(["desktop", "mobile"] as const).map((w) => (
            <button key={w} type="button" onClick={() => setWidth(w)} className={`rounded px-2 py-0.5 ${width === w ? "bg-surface-2 text-ink" : "text-subtle"}`}>{w}</button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4">
        <div className={`mx-auto overflow-hidden rounded-lg border border-line bg-canvas shadow-lg ${width === "mobile" ? "max-w-[390px]" : ""}`}>{children}</div>
      </div>
    </div>
  );
}

function Tabs({ tabs, current, onChange }: { tabs: string[]; current: string; onChange: (t: string) => void }) {
  return (
    <div className="flex gap-1 border-b border-line px-8">
      {tabs.map((t) => (
        <button key={t} type="button" onClick={() => onChange(t)} className={`-mb-px border-b-2 px-3 py-2.5 text-sm ${current === t ? "border-accent font-medium text-ink" : "border-transparent text-subtle hover:text-muted"}`}>{t}</button>
      ))}
    </div>
  );
}

function Section({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="space-y-4">
      <div><h3 className="text-sm font-semibold text-ink">{title}</h3>{hint && <p className="text-xs text-subtle">{hint}</p>}</div>
      {children}
    </section>
  );
}

function PublishingTab({ pub, setPub, onPreview, saved }: { pub: PubState; setPub: (p: PubState) => void; onPreview: () => void; saved: string }) {
  return (
    <div className="max-w-xl space-y-8">
      <Section title="Status">
        <div className="flex items-center gap-3"><StatusChip pub={pub} /><span className="text-xs text-subtle">{saved}</span></div>
      </Section>
      <Section title="Preview" hint="The unpublished page, visible only to people who can edit this.">
        <button type="button" onClick={onPreview} className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-surface-2">Open preview ↗</button>
      </Section>
      <Section title="Publish later" hint="Pick a time; it goes live by itself.">
        {pub.kind === "scheduled" ? (
          <div className="flex items-center gap-3 text-sm">Goes live {fmt(pub.at)}
            <button type="button" onClick={() => setPub({ kind: "draft" })} className="text-xs text-danger">Cancel schedule</button>
          </div>
        ) : (
          <ScheduleForm compact onSchedule={(at) => setPub({ kind: "scheduled", at })} />
        )}
      </Section>
      <Section title="History"><div className="text-xs text-subtle">Every autosaved draft is a version you can compare and restore.</div></Section>
    </div>
  );
}

/* ================================================================ Event */

function EventEditor({ variant, doc, setDoc, pub, setPub, role }: {
  variant: string; doc: EventDoc; setDoc: (d: EventDoc) => void; pub: PubState;
  setPub: React.Dispatch<React.SetStateAction<PubState>>; role: Role;
}) {
  const saved = useAutosave(doc, useCallback((f) => setPub(f), [setPub]));
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState("Content");
  const set = <K extends keyof EventDoc>(k: K) => (v: EventDoc[K]) => setDoc({ ...doc, [k]: v });
  const url = `qubit-il.com/events/${slugify(doc.title) || "…"}`;
  const upcoming = doc.dateTba || (doc.date ? doc.date >= TODAY : false);

  const title = (
    <div className="space-y-2">
      <Text big value={doc.title} onChange={set("title")} placeholder="Event title" />
      <Text value={doc.subtitle} onChange={set("subtitle")} placeholder="One-line subtitle (optional)" />
    </div>
  );
  const when = (
    <Section title="When and where">
      <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={doc.dateTba} onChange={(e) => set("dateTba")(e.target.checked)} /> Date to be announced</label>
      {!doc.dateTba && (
        <div className="grid grid-cols-3 gap-3">
          <Field label="Date" required><Text type="date" value={doc.date} onChange={set("date")} /></Field>
          <Field label="End date" hint="Multi-day only"><Text type="date" value={doc.end} onChange={set("end")} /></Field>
          <Field label="Time"><Text value={doc.time} onChange={set("time")} placeholder="17:00–19:30" /></Field>
        </div>
      )}
      <div className="text-xs text-subtle">Shown as <b className={upcoming ? "text-accent" : "text-muted"}>{upcoming ? "Upcoming" : "Past"}</b>, worked out from the date.</div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Place" required><Text value={doc.place} onChange={set("place")} placeholder="Tel Aviv, or Online" /></Field>
        <Field label="Address"><Text value={doc.address} onChange={set("address")} placeholder="Street, city" /></Field>
      </div>
    </Section>
  );
  const classify = (side = false) => (
    <div className={side ? "space-y-4" : "grid grid-cols-2 gap-3"}>
      <Field label="Kind" side={side}><Select value={doc.kind} onChange={set("kind")} options={EVENT_KINDS} /></Field>
      <Field label="Qubit-IL's part" side={side}><Select value={doc.role} onChange={set("role")} options={EVENT_ROLES} /></Field>
    </div>
  );
  const registration = (side = false) => (
    <div className="space-y-3">
      <Field label="Registration link" side={side} hint="Shown as a Register button while set"><Text value={doc.register} onChange={set("register")} placeholder="https://…" /></Field>
      <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={doc.invite} onChange={(e) => set("invite")(e.target.checked)} /> Invitation only</label>
    </div>
  );
  const image = <Field label="Main image" required><ImageDrop value={doc.image} onChange={set("image")} /></Field>;
  const summary = <Field label="Summary" hint="Short text on event cards"><Area value={doc.summary} onChange={set("summary")} rows={2} /></Field>;
  const about = <Field label="About"><BlockEditor blocks={doc.about} onChange={set("about")} allowMath={false} allowImages placeholder="What happens at the event" /></Field>;
  const gallery = <Section title="Gallery" hint="Usually added after the event. Photos only."><GalleryField items={doc.gallery} onChange={set("gallery")} /></Section>;

  const page = <EventPreview doc={doc} />;
  const overlay = preview && <PreviewOverlay url={url} onClose={() => setPreview(false)}>{page}</PreviewOverlay>;

  if (variant === "B")
    return (
      <div className="flex h-full flex-col">
        <TopBar crumbs={<Crumbs kind="Events" title={doc.title} />} pub={pub} setPub={setPub} role={role} saved={saved} isArticle={false} />
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(420px,5fr)_7fr]">
          <div className="space-y-8 overflow-auto border-r border-line px-6 py-6">{title}{image}{when}{classify()}{summary}{registration()}{about}{gallery}</div>
          <LivePane url={url}>{page}</LivePane>
        </div>
      </div>
    );

  if (variant === "C")
    return (
      <div className="flex h-full flex-col">
        <TopBar crumbs={<Crumbs kind="Events" title={doc.title} />} pub={pub} setPub={setPub} role={role} saved={saved} isArticle={false} noSchedule>{title}</TopBar>
        <Tabs tabs={["Content", "Media", "Details", "Publishing"]} current={tab} onChange={setTab} />
        <div className="flex-1 overflow-auto px-8 py-8">
          <div className="max-w-3xl space-y-8">
            {tab === "Content" && <>{summary}{about}</>}
            {tab === "Media" && <>{image}{gallery}</>}
            {tab === "Details" && <>{when}{classify()}{registration()}</>}
            {tab === "Publishing" && <PublishingTab pub={pub} setPub={setPub} onPreview={() => setPreview(true)} saved={saved} />}
          </div>
        </div>
        {overlay}
      </div>
    );

  return (
    <div className="flex h-full flex-col">
      <TopBar crumbs={<Crumbs kind="Events" title={doc.title} />} pub={pub} setPub={setPub} role={role} saved={saved} isArticle={false} onPreview={() => setPreview(true)} />
      <div className="flex min-h-0 flex-1">
        <div className="flex-1 overflow-auto px-10 py-8"><div className="mx-auto max-w-3xl space-y-8">{title}{image}{when}{summary}{about}{gallery}</div></div>
        <aside className="w-80 shrink-0 space-y-5 overflow-auto border-l border-line bg-surface px-5 py-6">{classify(true)}{registration(true)}</aside>
      </div>
      {overlay}
    </div>
  );
}

function TopBar({ crumbs, pub, setPub, role, saved, isArticle, onPreview, noSchedule, children }: {
  crumbs: ReactNode; pub: PubState; setPub: (p: PubState) => void; role: Role; saved: string; isArticle: boolean;
  onPreview?: () => void; noSchedule?: boolean; children?: ReactNode;
}) {
  return (
    <header className="border-b border-line px-8 py-3">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">{crumbs}</div>
        <StatusChip pub={pub} />
        <span className="text-xs whitespace-nowrap text-subtle">{saved}</span>
        <PublishButton pub={pub} setPub={setPub} role={role} isArticle={isArticle} onPreview={onPreview} scheduleInMenu={!noSchedule} />
      </div>
      {children && <div className="pt-4 pb-1">{children}</div>}
    </header>
  );
}

/* ================================================================ Article */

function ArticleEditor({ variant, doc, setDoc, pub, setPub, role, authors, setAuthors, math }: {
  variant: string; doc: ArticleDoc; setDoc: (d: ArticleDoc) => void; pub: PubState;
  setPub: React.Dispatch<React.SetStateAction<PubState>>; role: Role; authors: Author[]; setAuthors: (a: Author[]) => void; math: boolean;
}) {
  const saved = useAutosave(doc, useCallback((f) => setPub(f), [setPub]));
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState("Content");
  const set = <K extends keyof ArticleDoc>(k: K) => (v: ArticleDoc[K]) => setDoc({ ...doc, [k]: v });
  const slug = doc.slug || slugify(doc.title);
  const url = `qubit-il.com/news/${slug || "…"}`;
  const firstPara = doc.body.flatMap((b) => (b.type === "paragraph" && b.text ? [b.text] : []))[0] ?? "";

  const title = <Text big value={doc.title} onChange={(t) => setDoc({ ...doc, title: t })} placeholder="Article title" />;
  const type = (style: "select" | "pills" | "cards", side = false) => (
    <Field label="Article Type" required side={side} hint={role === "Author" ? "News and Announcement are for Editors" : undefined}>
      <TypePicker value={doc.type} onChange={set("type")} role={role} style={style} />
    </Field>
  );
  const author = (side = false) => (
    <Field label="Author profile" side={side} hint={role === "Editor" ? "The byline. Separate from who owns and edits the Article." : undefined}>
      <AuthorPicker authors={authors} setAuthors={setAuthors} value={doc.authorId} onChange={set("authorId")} role={role} />
    </Field>
  );
  const cover = <Field label="Cover image"><ImageDrop value={doc.cover} onChange={set("cover")} /></Field>;
  const body = <Field label="Body" required><BlockEditor blocks={doc.body} onChange={set("body")} allowMath={math} allowImages /></Field>;
  const excerpt = (
    <Field label="Excerpt" hint={doc.excerpt ? undefined : "Empty: the card uses the start of the first paragraph"}>
      <Area value={doc.excerpt} onChange={set("excerpt")} rows={2} placeholder={firstPara.slice(0, 160)} />
    </Field>
  );
  const meta = (side = false) => (
    <div className="space-y-4">
      <Field label="Date" side={side} hint="Filled in on first publish; Editors can change it"><Text type="date" value={doc.date} onChange={set("date")} /></Field>
      <Field label="Web address" side={side}>
        <div className="flex items-center rounded-md border border-line bg-canvas text-sm"><span className="pl-3 text-subtle">/news/</span>
          <input value={slug} onChange={(e) => set("slug")(e.target.value)} className="w-full bg-transparent px-1 py-2 text-ink focus:outline-none" />
        </div>
      </Field>
    </div>
  );

  const page = <ArticlePreview doc={doc} authors={authors} />;
  const overlay = preview && <PreviewOverlay url={url} onClose={() => setPreview(false)}>{page}</PreviewOverlay>;
  const takenDownNote = pub.kind === "takenDown" && (
    <div className="border-b border-danger/40 bg-danger/10 px-8 py-2 text-sm text-danger">Taken down by an Editor. {role === "Author" ? "You can't edit or republish it." : "Its owner can't edit or republish it."}</div>
  );

  if (variant === "B")
    return (
      <div className="flex h-full flex-col">
        <TopBar crumbs={<Crumbs kind="Articles" title={doc.title} />} pub={pub} setPub={setPub} role={role} saved={saved} isArticle />
        {takenDownNote}
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(440px,5fr)_7fr]">
          <div className="space-y-7 overflow-auto border-r border-line px-6 py-6">{title}{type("pills")}{author()}{cover}{body}{excerpt}{meta()}</div>
          <LivePane url={url}>{page}</LivePane>
        </div>
      </div>
    );

  if (variant === "C")
    return (
      <div className="flex h-full flex-col">
        <TopBar crumbs={<Crumbs kind="Articles" title={doc.title} />} pub={pub} setPub={setPub} role={role} saved={saved} isArticle noSchedule>{title}</TopBar>
        {takenDownNote}
        <Tabs tabs={["Content", "Media", "Details", "Publishing"]} current={tab} onChange={setTab} />
        <div className="flex-1 overflow-auto px-8 py-8">
          <div className="max-w-3xl space-y-8">
            {tab === "Content" && body}
            {tab === "Media" && cover}
            {tab === "Details" && <>{type("cards")}{author()}{excerpt}{meta()}</>}
            {tab === "Publishing" && <PublishingTab pub={pub} setPub={setPub} onPreview={() => setPreview(true)} saved={saved} />}
          </div>
        </div>
        {overlay}
      </div>
    );

  return (
    <div className="flex h-full flex-col">
      <TopBar crumbs={<Crumbs kind="Articles" title={doc.title} />} pub={pub} setPub={setPub} role={role} saved={saved} isArticle onPreview={() => setPreview(true)} />
      {takenDownNote}
      <div className="flex min-h-0 flex-1">
        <div className="flex-1 overflow-auto px-10 py-8"><div className="mx-auto max-w-3xl space-y-8">{title}{cover}{body}{excerpt}</div></div>
        <aside className="w-80 shrink-0 space-y-5 overflow-auto border-l border-line bg-surface px-5 py-6">{type("select", true)}{author(true)}{meta(true)}</aside>
      </div>
      {overlay}
    </div>
  );
}

/* ================================================================ Application windows (#6) */

const days = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);

function windowStatus(r: WindowRow, today: string): { label: string; open: boolean; error?: string } {
  if (r.close && r.open && r.close < r.open) return { label: "Close date is before the open date", open: false, error: "x" };
  if (!r.open) return { label: "No open date: applications closed", open: false };
  if (today < r.open) return { label: `Opens in ${days(today, r.open)} days`, open: false };
  if (r.close && today > r.close) return { label: `Closed on ${r.close}`, open: false };
  return { label: r.close ? `Open until ${r.close}` : "Open until you set a close date", open: true };
}

function WindowsScreen({ rows, setRows }: { rows: WindowRow[]; setRows: (r: WindowRow[]) => void }) {
  const [today, setToday] = useState(TODAY);
  const [peek, setPeek] = useState(rows[0].id);
  const set = (id: string, patch: Partial<WindowRow>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const shown = rows.find((r) => r.id === peek)!;
  const s = windowStatus(shown, today);
  const openOnes = rows.filter((r) => windowStatus(r, today).open);

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 border-b border-line px-8 py-3">
        <div className="flex-1"><div className="text-xs text-subtle">Settings /</div><h1 className="text-lg font-semibold">Application windows</h1></div>
        <span className="text-xs text-subtle">Saves straight to the live site</span>
        <button type="button" className="rounded-md bg-accent px-4 py-1.5 text-sm font-semibold text-accent-ink">Save</button>
      </header>
      <div className="flex-1 overflow-auto px-8 py-8">
        <p className="mb-6 max-w-2xl text-sm text-muted">Programs themselves stay in code. Here you only set when each one takes applications. Outside its window, the application form says “Applications are closed”, and the program drops out of the form&apos;s program list.</p>
        <div className="mb-4 flex items-center gap-2 text-xs text-subtle">Pretend today is <span className="w-44"><input type="date" value={today} onChange={(e) => setToday(e.target.value)} className={`${inputCls} py-1`} /></span></div>
        <div className="overflow-hidden rounded-lg border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left text-xs text-subtle uppercase"><tr><th className="px-4 py-2">Program</th><th className="px-4 py-2">Opens</th><th className="px-4 py-2">Closes (optional)</th><th className="px-4 py-2">Right now</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const st = windowStatus(r, today);
                return (
                  <tr key={r.id} onClick={() => setPeek(r.id)} className={`cursor-pointer border-t border-line ${peek === r.id ? "bg-surface-2/60" : ""}`}>
                    <td className="px-4 py-2 font-medium">{r.name}</td>
                    <td className="px-4 py-2"><input type="date" value={r.open} onChange={(e) => set(r.id, { open: e.target.value })} className={`${inputCls} py-1`} /></td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-1">
                        <input type="date" value={r.close} onChange={(e) => set(r.id, { close: e.target.value })} className={`${inputCls} py-1`} />
                        {r.close && <button type="button" title="Remove close date" onClick={() => set(r.id, { close: "" })} className="px-1 text-subtle hover:text-danger">×</button>}
                      </div>
                    </td>
                    <td className="px-4 py-2"><span className={`rounded-full px-2.5 py-0.5 text-xs whitespace-nowrap ${st.error ? "bg-danger/20 text-danger" : st.open ? "bg-accent text-accent-ink" : "bg-surface-2 text-muted"}`}>{st.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-10 grid max-w-4xl grid-cols-2 gap-6">
          <div>
            <div className="mb-2 text-xs font-semibold tracking-wider text-subtle uppercase">The public form for: {shown.name}</div>
            <div className="rounded-lg border border-line p-5">
              {s.open ? (
                <div className="space-y-3 text-sm">
                  <div className="font-semibold">Apply to {shown.name}</div>
                  <div className={`${inputCls} text-subtle`}>Full name</div><div className={`${inputCls} text-subtle`}>Email</div>
                  <div className={`${inputCls} text-subtle`}>Pitch deck (PDF)</div>
                  <span className="inline-block rounded-md bg-accent px-4 py-2 font-semibold text-accent-ink">Send application</span>
                </div>
              ) : (
                <div className="py-6 text-center"><div className="font-semibold">Applications are closed</div><div className="mt-1 text-sm text-subtle">{shown.open && today < shown.open ? `They open on ${shown.open}.` : "Follow our newsletter to hear when the next cycle opens."}</div></div>
              )}
            </div>
          </div>
          <div>
            <div className="mb-2 text-xs font-semibold tracking-wider text-subtle uppercase">The form&apos;s program list today</div>
            <div className="rounded-lg border border-line p-5 text-sm">
              {openOnes.length ? openOnes.map((r) => <div key={r.id} className="py-1">◉ {r.name}</div>) : <div className="text-subtle">No program is open, so the application form is closed.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
