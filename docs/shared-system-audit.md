# Shared UI system — audit (2026-12-01)

Input for the next session: turning the repeated patterns below into shared components so every
page is assembled from the same parts. Line numbers are as of commit `45f7f00` plus the
illustration/fixed-header work.

**Verdict.** The page skeleton is already shared: `Container`, `Section`/`SectionHeader`,
`PageHeader`, `type.*`, `layout.*`, `Button`, `TextLink`, `MediaCard`, `Media`, `LogoGrid`.
Below that level, about a dozen patterns are copied by hand, and several copies have drifted
apart: same-looking things now have different sizes, padding or radius on different pages.

---

## 1. Duplicated code

Each item: where it is → what to make of it.

### 1.1 "Link label" inside a clickable card (5 copies)
A `TextLink` look (`inline-flex items-center gap-1.5 text-sm font-semibold text-accent` + chevron or
external icon), rendered as a `<span>` because the whole card is already the link.
- `src/components/home/Sections.tsx:16` (`TileLink`, the only named one)
- `src/components/ui/MediaCard.tsx:31`
- `src/components/events/EventCard.tsx:57`
- `src/app/news/page.tsx:34`
- `src/app/about/page.tsx:60`

→ **`LinkLabel`** (non-anchor TextLink), exported next to `TextLink`. The top padding varies
(`pt-6`, `pt-8`, `pt-5`), so let `mt-auto` + one standard gap live in the component.

### 1.2 External-link detection (3 copies)
`/^https?:\/\//` in `primitives.tsx:29`, `MediaCard.tsx:19`, `home/Sections.tsx:12-13` (plus
`extProps`). Hand-written `target="_blank" rel="noreferrer"` in `about/page.tsx:33`,
`LogoGrid.tsx:69`, `contact/page.tsx:34,43`, `events/[slug]/page.tsx:225`.
→ export **`isExternal` / `externalProps`** from one place; use everywhere.

### 1.3 Stat / key-fact list (`dt` label + `dd` value) (3 copies, all different)
- `programs/page.tsx:14` `Specs`: horizontal row between hairlines, `dd text-lg font-semibold`
- `home/Sections.tsx:130` Spotlight: vertical, `divide-y`, `py-6`, `dd text-lg font-semibold`
- `about/page.tsx:107` mission values: vertical, `divide-y`, `py-7`, `dt type.h4`, `dd type.small`
- `events/[slug]/page.tsx:118` `SideRow`: label/value on one line, `dd text-sm font-semibold`

→ **`Facts`** with `layout="row" | "stack" | "inline"`. Adds the missing `type.stat` style (the
hand-written `text-lg font-semibold`).

### 1.4 Media + details panel (2 copies, drifted)
Grid `lg:grid-cols-[7fr_5fr]`, media left, `rounded-media bg-surface px-8` `divide-y` list right.
- `about/page.tsx:105` (`content-center`, rows `py-7`)
- `home/Sections.tsx:128` (`content-start`, rows `py-6`)

→ **`MediaPanel`** (media + `Facts layout="stack"`), with a single choice of alignment and padding.

### 1.5 Featured story panel (2 copies, drifted)
Whole-card link, `theme-dark bg-panel p-8 sm:p-12` text half + media half, `lg:grid-cols-[5fr_7fr]`.
- `news/page.tsx:27`: media `lg:min-h-[440px]`
- `home/Sections.tsx:70`: media `lg:min-h-[420px]`

→ **`FeatureCard`**. Pick one height.

### 1.6 Sub-section header inside a `Section` (5 versions)
Title (and optional aside) above a block inside a section.

| Where | Title style | Spacing | Rule |
|---|---|---|---|
| `programs/page.tsx:46` `SubHeader` | `type.h3` | `mb-8` | none |
| `about/page.tsx:82` `Group` | `type.h3` | `mt-16 pt-10 mb-8` | `border-t` above |
| `events/[slug]/page.tsx:239` Gallery | **`type.h2`** | `mb-8` | none |
| `events/page.tsx:43` year groups | **`type.h2`** | `mb-6 pb-4` | `border-b` below |
| `events/[slug]/page.tsx:82` "About the event" | `type.label` | `pb-3 mt-12` | `border-b` below |

→ **`SubSection`** (`title`, `aside`, `divider?`): one title size (`h3`), one spacing.

### 1.7 Dash-marker bullet list (2 copies)
`relative ps-5 before:absolute before:start-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-line-strong`
- `programs/page.tsx:34` `List`
- `events/[slug]/page.tsx:209`

→ **`DashList`**, or a `.list-dash` utility in `globals.css`.

### 1.8 Numbered marker `01`, `02`… (5 copies)
`font-mono text-sm text-subtle` + local `pad()`: `programs/page.tsx:133, 177, 209, 236`,
`ProgramIndex.tsx:20` (ket label). Also `EventCard.tsx:17` (`font-mono text-xs uppercase`).
→ add **`type.mono`** to the type scale; move `pad` to a shared helper (or an `Index` component).

### 1.9 Tags / chips (3 versions)
- `programs/page.tsx:164`: `border-line-strong px-3 py-1.5 text-sm font-semibold`
- `ProgramIndex.tsx:44`: `border-line px-3 py-1.5 text-sm text-muted`
- `EventCard.tsx:53`: `border-line px-2.5 py-1 text-xs font-semibold text-muted`

→ **`Tag`** with `size="sm" | "md"`.

### 1.10 Live status dot (2 copies)
Pulsing `size-1.5 animate-pulse rounded-full bg-accent` + accent label:
`ProgramIndex.tsx:49-50`, `events/[slug]/page.tsx:131-132`. → **`StatusLabel`**.

### 1.11 Back link (2 copies)
`TextLink` with `[&>svg]:order-first [&>svg]:rotate-180` inside `Container pt-14 sm:pt-20`:
`news/[slug]/page.tsx:26`, `events/[slug]/page.tsx:29`.
→ `TextLink direction="back"`, and part of **`ArticleHeader`** (1.12).

### 1.12 Detail-page header (2 hand-built copies)
Neither detail page uses `PageHeader`; each builds its top (back link, eyebrow/status, H1, meta)
with its own spacing: `news/[slug]/page.tsx:26-55`, `events/[slug]/page.tsx:29, 48-71`.
→ **`ArticleHeader`** (back link, eyebrow, title, meta), shared by both.

### 1.13 Button look outside `Button` (1 copy)
`events/[slug]/page.tsx:248`: the `<summary>` re-creates the ghost button by hand, because
`Button` only renders a `<Link>`. → let `Button` render as `summary`/`button` (`as` prop), or
export its class string as `buttonStyles(variant)`.

### 1.14 Highlight tile (2 copies)
`theme-highlight-soft rounded-card bg-highlight-soft p-8` + label/title/body/actions:
`news/page.tsx:62` (newsletter), `home/Sections.tsx:85`. → **`Tile tone="highlight" | "highlight-soft"`**.

---

## 2. Uneven layouts (same thing, different look)

### 2.1 Card padding: four values for the same kind of card
- `p-5`: `EventCard` sm, Registration box (`events/[slug]/page.tsx:192`)
- `p-6`: `MediaCard`, `EventCard` md, ecosystem area cards (`ecosystem/page.tsx:53`), Leap cohort, workshop stages
- `p-8`: platform cards (`home/Sections.tsx:49`), home tiles, newsletter tile, Leap lists, Fellows panel, About leader card (`sm:p-8`)
- `p-8 sm:p-12`: feature panels, "How to apply"

Proposal: three steps tied to card role: `sm` (p-5, dense lists), `md` (p-6, grid cards), `lg`
(p-8, standalone panels). Panels with `sm:p-12` stay as `FeatureCard`.

### 2.2 Corner radius rule is broken on Programs and About
The documented rule (`primitives.tsx`): cards `rounded-card` (8px), images and featured panels
`rounded-media` (16px). On one page, cards that look the same use both:
- `programs/page.tsx:94,98` Leap lists: `rounded-media`, but `:108` cohort cards: `rounded-card`
- `programs/page.tsx:158` Fellows panel: `rounded-media`, but `:208` stages: `rounded-card`
- `about/page.tsx:53` leader card: `rounded-media`, but `:75` board/team portraits: `rounded-card`

Decide what a "featured panel" is and encode the radius in the card component, not per page.

### 2.3 Card media aspect ratio differs between listing pages
`MediaCard` and ecosystem cards: `aspect-[16/10]`. `EventCard`: `aspect-[16/9]`. News and Events
pages are siblings in the nav, so their grids look subtly different. Pick one.

### 2.4 Card hover differs
`MediaCard` and `EventCard`: background shifts to `surface-2`. About cards: image color and zoom
only. Logo tiles: `ink/5` wash. Home tiles: no hover. Define a hover per card type in the components.

### 2.5 Pages that skip `Section`
- `contact/page.tsx:21` and `privacy/page.tsx:13`: `Container` + `layout.section` directly, with no
  `SectionHeader`.
- `not-found.tsx:5`: its own `py-32`, no `PageHeader`.
- `events/[slug]/page.tsx:48`: main block `pb-16 pt-8 sm:pb-20`, not `layout.section`.
- `events/[slug]/page.tsx:237` Gallery: rebuilds `Section` by hand to put a count next to the
  title. Fix by letting `Section`/`SectionHeader` take an `aside`.

### 2.6 Text sized by hand (against "Never size text by hand")
- Prose body is `text-lg` on news posts (`news/[slug]/page.tsx:60`) but default size on Privacy
  (`privacy/page.tsx:14`): the site's two long-form pages read at different sizes.
- `events/[slug]/page.tsx:204`: `text-lg` + `type.body` for event descriptions.
- `EventCard.tsx:16`: `text-2xl` / `text-base` date numbers.
- `.prose-site` headings in `globals.css:76-77` use their own sizes (1.75rem / 1.25rem) instead
  of the `type.h2`/`type.h3` scale.
- Missing styles that caused these: `type.stat`, `type.mono`, a `type.prose` size.

### 2.7 Section-internal spacing
Blocks inside a section are separated by `mt-16` (Programs, About), `mt-12` (Leap photos,
Programs schools facts), `mt-10` (Fellows note) or `mt-8`. Proposal: `mt-12` between a header
and its content (already the rule), `mt-16` between sub-sections, and nothing else.

---

## 3. Proposed shared set (build order)

1. **Type scale additions:** `type.stat`, `type.mono`, `type.prose`; align `.prose-site` headings to `type.h2`/`h3`.
2. **Helpers:** `isExternal`, `externalProps`, `pad`.
3. **Small parts:** `LinkLabel`, `Tag`, `StatusLabel`, `DashList`, `Button as=…`, `TextLink direction="back"`.
4. **Blocks:** `Facts`, `SubSection`, `Card` (padding/radius/hover by role), `Tile`.
5. **Composites:** `FeatureCard`, `MediaPanel`, `ArticleHeader`; `SectionHeader` gets `aside`.
6. **Migrate pages:** Programs and the event detail page have the most copies; then About, Home, News, Contact/Privacy/404.
7. **Guardrail:** extend the design-skeleton comment in `primitives.tsx`, and consider an ESLint
   `no-restricted-syntax` rule (or a grep in `lint`) that flags raw `text-(xs|sm|lg|xl|2xl)` in `src/app`.

Check with the user before choosing: the card padding steps (2.1), the radius rule (2.2), and the
card aspect ratio (2.3) are visual decisions.
