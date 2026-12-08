"use client";

/** PROTOTYPE (wayfinder #11) — throwaway. Rough renders of the public Event and Article pages. */

import { TODAY, type ArticleDoc, type Author, type Block, type EventDoc } from "./data";
import { Avatar, MathView } from "./ui";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 text-[17px] leading-relaxed text-muted">
      {blocks.map((b) => {
        if (b.type === "paragraph") return b.text ? <p key={b.id}>{b.text}</p> : null;
        if (b.type === "heading") return b.text ? <h2 key={b.id} className="pt-2 text-2xl font-semibold text-ink">{b.text}</h2> : null;
        if (b.type === "list") return <ul key={b.id} className="list-disc space-y-1 pl-6">{b.text.split("\n").filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}</ul>;
        if (b.type === "math") return <MathView key={b.id} tex={b.tex} />;
        if (b.type === "image" && b.img)
          return (
            <figure key={b.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.img.src} alt={b.img.alt ?? ""} className="w-full rounded-[var(--radius-media)]" />
              {b.img.caption && <figcaption className="mt-2 text-center text-sm text-subtle">{b.img.caption}</figcaption>}
            </figure>
          );
        return null;
      })}
    </div>
  );
}

export function EventPreview({ doc }: { doc: EventDoc }) {
  const upcoming = !doc.dateTba && doc.date ? doc.date >= TODAY : doc.dateTba;
  const when = doc.dateTba || !doc.date ? "Date to be announced" : `${date(doc.date)}${doc.end ? ` – ${date(doc.end)}` : ""}`;
  return (
    <article className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        {upcoming && <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium text-accent-ink">Upcoming</span>}
        {doc.kind && <span className="rounded-full border border-line px-2.5 py-0.5 text-muted">{doc.kind}</span>}
        {doc.role && <span className="rounded-full border border-line px-2.5 py-0.5 text-muted">Qubit-IL: {doc.role}</span>}
      </div>
      <h1 className="text-4xl font-semibold tracking-tight text-ink">{doc.title || "Untitled event"}</h1>
      {doc.subtitle && <p className="mt-2 text-lg text-muted">{doc.subtitle}</p>}
      <p className="mt-4 text-sm text-subtle">{when}{doc.time && ` · ${doc.time}`}{doc.place && ` · ${doc.place}`}{doc.address && `, ${doc.address}`}</p>
      {(doc.register || doc.invite) && (
        <div className="mt-5">
          {doc.register ? <span className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-ink">Register</span> : <span className="text-sm text-subtle">Invitation only</span>}
        </div>
      )}
      {doc.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={doc.image.src} alt={doc.image.alt ?? ""} className="mt-8 aspect-[16/10] w-full rounded-[var(--radius-media)] object-cover" />
      )}
      <div className="mt-8"><Blocks blocks={doc.about} /></div>
      {doc.gallery.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold text-ink">Gallery</h2>
          <div className="grid grid-cols-3 gap-2">
            {doc.gallery.map((g) => (
              <figure key={g.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.src} alt="" className="aspect-[4/3] w-full rounded-md object-cover" />
                {g.caption && <figcaption className="mt-1 text-xs text-subtle">{g.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export function ArticlePreview({ doc, authors }: { doc: ArticleDoc; authors: Author[] }) {
  const author = authors.find((a) => a.id === doc.authorId);
  return (
    <article className="mx-auto max-w-[680px] px-6 py-10">
      <div className="text-xs font-semibold tracking-wider text-accent uppercase">{doc.type ?? "No type yet"}</div>
      <h1 className="mt-2 text-4xl leading-tight font-semibold tracking-tight text-ink">{doc.title || "Untitled article"}</h1>
      <div className="mt-5 flex items-center gap-3 text-sm">
        <Avatar a={author} size={36} />
        <div>
          <div className="font-medium text-ink">{author?.name ?? "Qubit-IL"}</div>
          <div className="text-subtle">{doc.date ? date(doc.date) : "Date set when first published"}</div>
        </div>
      </div>
      {doc.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={doc.cover.src} alt={doc.cover.alt ?? ""} className="mt-8 aspect-[16/10] w-full rounded-[var(--radius-media)] object-cover" />
      )}
      <div className="mt-8"><Blocks blocks={doc.body} /></div>
      {author?.bio && (
        <div className="mt-12 flex gap-3 border-t border-line pt-6 text-sm">
          <Avatar a={author} size={40} />
          <div><div className="font-medium text-ink">{author.name}</div><div className="text-subtle">{author.bio}</div></div>
        </div>
      )}
    </article>
  );
}
