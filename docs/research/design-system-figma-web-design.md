# Design system for Qubit-IL: Figma's web-design guidance applied to this repo

Research date: 2026-11-28. Repo state: `551ede9` (main). Sources are primary (Figma, W3C, Tailwind) unless flagged. Contrast ratios were computed with the WCAG 2.2 relative-luminance formula and are not rounded (script logic in "Contrast audit" below).

## Summary

- **Figma's own model of an excellent system is small and layered.** Use primitive tokens (raw values), semantic tokens (intent), and component tokens only when needed. Figma says two layers are enough for many teams, and that "every new layer is another thing to maintain" ([F-arch]). Qubit-IL should stay at two layers (primitive and semantic) plus a handful of component tokens.
- **The current system already has most of a good skeleton.** It has a flat semantic-ish palette (`canvas/surface/ink/muted/accent`), one type family, two radii, and a `Section` + `MediaCard` layout grammar. What's missing is a primitive layer, a single source of truth, and enforcement.
- **Make the source a DTCG JSON file, and generate CSS from it.** The W3C Design Tokens Format Module 2025.10 is stable ([DTCG-format]), and its Resolver Module expresses light/dark as a `theme` modifier ([DTCG-resolver]). Figma can import and export this format ([F-howto]). Once the CSS is generated, the duplicated LIGHT block (`globals.css:61-87` and `:89-113`) stops being hand-maintained.
- **Fix three contrast failures and some drift.** Light-mode accent text on `surface-2` is 4.49:1 and fails 4.5:1; this is the MediaCard hover state. Form input boundaries are 1.30–1.39:1, below the 3:1 non-text minimum, in both themes. The light ghost-button border is 2.29:1. The rest of the text pairs pass AA, and most pass AAA.
- **Lock the type scale and remove off-scale values.** `type` defines 5 styles, but pages hand-roll headings: 11 uses of `type.*` against 18 heading tags in `src/app`. There are also off-scale sizes: `text-[13px]`, `text-[11px]`, and a news h1 that differs from `type.h1`.
- **Remove two things that conflict with the owner's constraints.** The home "stats strip" (`Sections.tsx:47-54`) and the `grid` placeholder motif (`Media.tsx:145-163`, a grid-line background) are both on the avoid list.
- **Brand assets block non-site use.** The wordmark exists only as PNG (`public/brand/`). Social images, decks, and posters need a vector master (SVG and PDF) and a token-driven OG template.
- **Deliverables, in order:** (1) contrast fixes; (2) `tokens/*.tokens.json` + resolver, with a build script that emits `globals.css` theme blocks; (3) a locked type and spacing scale in `primitives.tsx`; (4) a `/design` reference page; (5) SVG logo and asset templates. Total effort is roughly 3–5 focused days, excluding logo vectorisation.

## What Figma says about web design

| Principle | Figma's guidance | Source |
|---|---|---|
| Fundamentals | Five fundamentals: content, layout, navigation, visual style, function. "Making your website easy to understand is key to user-centric design." | [F-web] |
| Visual style and consistency | Use a brand style guide for a consistent color scheme, imagery, and typeface. Apply hierarchy, balance, and white space. | [F-web] |
| Hierarchy | Hierarchy is built from alignment, color, contrast, proximity, size, texture, and time. Use "a pre-set color palette with good contrast." | [F-hier] |
| Typography | "Size is the strongest indicator of visual hierarchy." Pick a type scale and reuse it. Use 2–3 weights. Lines of about 45–75 characters. Body leading 1.2–1.45×. Text must survive 200% zoom and WCAG 1.4.12 spacing. | [F-type] |
| Consistency | Use 2–3 typefaces at most. Start color with one primary, one secondary, a few tints, black, and white. Put titles in the same place on every screen. Deliberate inconsistency is for emphasis only. | [F-consist] |
| Layout and grid | Column, modular, and baseline grids. Margins, columns, and gutters. Three columns is "the UX sweet spot". Use rem-based units (0.5 or 1rem base). | [F-grid] |
| Responsiveness | Use relative units, CSS grid or flexbox, and breakpoints defined up front. Use `clamp()` for fluid type. Test touch targets. Mobile-first is common. | [F-resp], [F-web] |
| Accessibility | Check contrast. Add alt text for screen readers. Readability depends on contrast, size, line length, and leading. The page gives no numbers; WCAG supplies them (below). | [F-a11y] |
| Function and UX | Load time matters. Figma cites a 2.5× conversion difference between 1 s and 5 s pages. Test with users before building. | [F-web] |

**WCAG 2.2 numbers that make these principles testable:**
- 1.4.3 Contrast (Minimum, AA): 4.5:1 for text, 3:1 for large text. Large text is at least 18pt (about 24px), or 14pt bold (about 18.5px bold) ([WCAG], [WCAG-contrast]).
- 1.4.11 Non-text Contrast (AA): UI component boundaries and states need 3:1 against adjacent colors ([WCAG]).
- 2.5.8 Target Size (Minimum, AA): targets must be 24×24 CSS px, with spacing, inline, and other exceptions ([WCAG-target]).
- 2.2.2 Pause, Stop, Hide (A): auto-moving content that lasts more than 5 s needs a pause control ([WCAG]).
- 2.3.3 Animation from Interactions (AAA): interaction-triggered motion must be possible to disable ([WCAG]).
- 1.1.1 Non-text Content (A): images need text alternatives ([WCAG]).
- Contrast thresholds are not rounded, so 4.499:1 fails 4.5:1 ([WCAG-contrast]).

## What makes an excellent design system

1. **Tiers.**
   - Primitives hold raw values. Semantic tokens "name the intent behind a value". Component tokens "map that intent to a specific piece of UI" ([F-arch]).
   - Semantic tokens should point only to primitives ([F-tokens]).
   - "Name every token for what it does rather than what it is." For example, `text-secondary` survives a rebrand and `gray-text` does not ([F-tokens]).
   - Two tiers suffice for many teams. Add the third only when a large component library needs it ([F-arch]).
   - Hide primitives from consumers, so the published surface stays small and the underlying values can change ([F-arch], [F-howto]).
2. **One source of truth, in version control.**
   - Changes go through PRs, with diff, history, and owner. Automate check → build → test → publish, and notify consumers of changes ([F-arch]).
   - Tokens are usually stored as JSON. The W3C DTCG format is the shared standard ([F-tokens]).
3. **The standard file format (DTCG 2025.10, stable).**
   - Files are `.tokens.json`. A token is an object with `$value`. Groups can set `$type`, which their tokens inherit. Other fields are `$description` and `$deprecated`. Aliases use `{group.token}` ([DTCG-format]).
   - Color values take the form `{colorSpace, components, alpha?, hex?}`. Dimension values take `{value, unit: px|rem}`. Composite types cover typography, shadow, border, transition, and gradient ([DTCG-format]).
   - Themes are handled by the separate Resolver Module. A `.resolver.json` file holds `sets`, `modifiers` (for example `theme` with `light`/`dark` contexts), and a `resolutionOrder` ([DTCG-resolver]).
   - Caveat: the resolver report's required `version` string is inconsistent within the document. It says `2025-10-01` in one place and `2025-11-01` in another, so check what your tooling expects ([DTCG-resolver]).
   - Tooling caveat: Style Dictionary v4 has "first-class support" for DTCG, but says "2025.10 does not have full support yet… work in progress in v5" ([SD-dtcg]).
4. **Modes.**
   - A Figma mode is an alternate set of values for the same variables. Children inherit the nearest parent's mode ("Auto") ([F-modes]).
   - Use modes for value changes and variants for structural changes ([F-howto]).
   - Figma variables hold one value and respond to modes. Styles hold composites such as gradients and effect stacks. Many libraries keep both ([F-howto]).
   - Figma can export and import variables as DTCG JSON. Its "Code syntax" setting shows the CSS name in Dev Mode ([F-howto]).
5. **Components, patterns, and documentation.**
   - A design system is reusable components, design tokens, patterns, documentation on how and when to use each, and guidelines ([F-ds]).
   - A brand style guide adds logo usage, color specs (RGB/HEX/CMYK), imagery, and voice, plus real do and don't examples. Keep it to about 25–35 pages and review it every 6–12 months ([F-style]).
6. **Code mapping in Tailwind v4.**
   - `@theme` variables generate utilities and are also emitted as CSS variables. Use `:root` for variables that shouldn't generate utilities ([TW-theme]).
   - `@theme` must be top-level, so it can't live inside media queries or selectors. Per-theme values are therefore overrides on selectors outside `@theme`, which is the pattern this repo already uses ([TW-theme]).
   - `--color-*: initial` removes Tailwind's default palette, so only brand colors exist ([TW-theme]).
   - A theme can live in its own CSS file or package and be imported. This is the route to reusing tokens in other projects ([TW-theme]).
   - Variables that reference other variables should use `@theme inline` ([TW-theme]).

## Audit of the current Qubit-IL system

### Already good (keep)

- **Few, well-named semantic roles.** The roles are `canvas, surface, surface-2, line, ink, muted, subtle, accent, accent-ink` (`src/app/globals.css:10-22`), and each has a role comment. This matches Figma's "name for what it does" rule ([F-tokens]).
- **One skeleton.** `primitives.tsx:30-37` documents the type scale, spacing, shape, and color rules. `Section` (`:140-165`) and `MediaCard` ("the one card", `MediaCard.tsx:5`) enforce them, and home sections say they use the same skeleton (`Sections.tsx:7-10`). This is the "few clear rules" the owner wants.
- **One family, two radii.** Inter is the only family (`globals.css:30`, `layout.tsx:10`). The radii are 8px `card` and 16px `media` (`globals.css:32-33`). The single family is within Figma's 2–3 typeface guidance ([F-consist]).
- **Theme mechanics are sound.** The site follows the system setting by default, has a manual `data-theme` override, and runs a pre-paint init script (`lib/theme.ts:8`, `layout.tsx:29`). It doesn't use `light-dark()`, and `color-scheme` is set per mode.
- **Contextual modes exist.** `.theme-dark/.theme-brand/.theme-soft` (`globals.css:125-146`) are effectively a "surface context" modifier, the same thing Figma's Auto mode inheritance does ([F-modes]).
- **The hero field is driven by tokens.** It reads `--field-*` per theme (`globals.css:53-58`, `FieldBackdrop.tsx:209-220`) and re-themes on toggle or system change (`FieldBackdrop.tsx:464-471`).
- **Motion and accessibility basics are in place.**
  - There is a global reduced-motion reset (`globals.css:170-177`).
  - The hero has a pause control, which satisfies WCAG 2.2.2, and starts paused under reduced motion (`Hero.tsx:17-23`, `:73-86`).
  - There is a skip link (`Header.tsx:59-64`) and a global `:focus-visible` ring (`globals.css:164-168`).
  - Images carry alt text (`Logo.tsx:14-15`, `Media.tsx:56`, `LogoGrid.tsx:16`), and placeholder SVGs use `role="img"` + `aria-label` (`Media.tsx:75-76`).

### Contrast audit (WCAG 2.2, unrounded)

| Pair | Dark | Light | Verdict |
|---|---|---|---|
| ink on canvas / surface / surface-2 | 17.82 / 16.67 / 15.15 | 19.13 / 17.54 / 16.02 | AAA |
| muted on canvas / surface / surface-2 | 9.98 / 9.34 / 8.48 | 9.29 / 8.52 / 7.78 | AAA |
| subtle on canvas / surface / surface-2 | 5.64 / 5.27 / 4.79 | 5.66 / 5.19 / 4.74 | AA |
| accent text on canvas | 8.87 | 5.36 | AA |
| accent text on surface | 8.30 | 4.91 | AA (light is close) |
| **accent text on surface-2** | 7.54 | **4.49** | **Light fails 1.4.3.** This is the MediaCard hover state: `MediaCard.tsx:24` (hover `bg-surface-2`) with `:31` (accent label) |
| danger on canvas | 10.24 | 6.57 | AA |
| accent-ink on accent (primary button) | 8.66 | 5.36 | AA |
| accent-ink on accent-hover | 12.84 | 7.75 | AAA |
| focus ring (accent) vs canvas | 8.87 | 5.36 | Passes 1.4.11 |
| **ghost button border** (`ink/35`, `primitives.tsx:58`) | 3.01 | **2.29** | **Light fails 1.4.11.** Dark passes by 0.01 |
| **input border** (`line`) vs surface / canvas (`ContactForm.tsx:11`) | **1.30 / 1.39** | **1.23 / 1.35** | **Fails 1.4.11 in both.** The input fill is also near-invisible (surface vs canvas: 1.07 / 1.09) |
| Fixed surface: ink / muted / subtle / accent on `feature` #1a1f3c | 14.76 / 9.68 / 5.94 / 7.35 | same | AA+ |
| Fixed surface: ink / white on `brand` #0c5d78 | 6.75 / 7.36 | same | AA |
| **muted #c3c8de on `brand`** (`.theme-brand` inherits it, `globals.css:129`) | **4.43** | same | **Latent fail.** Not used today (`Sections.tsx:89-92` has only a title and link), but any body text added to that tile fails |
| Fixed surface: ink / muted on `brand-soft` #9af5ee (`.theme-soft`) | 14.13 / 11.94 | same | AAA |
| Raw cyan #12bfe3 as text on white | 2.19 | — | Never use it in light mode. The current light remap to #0a7491 is correct |
| Tile edges: aqua tile vs white canvas; teal tile vs dark canvas; feature vs dark canvas | 2.64 (teal), 1.21 (feature) | 1.26 (aqua) | Decorative. The text inside carries contrast, but in light mode the aqua tile barely separates from the page |

Target size: icon buttons are 36px (`Header.tsx:140`, `ThemeToggle.tsx:43`, `Hero.tsx:77`) and pass 2.5.8. Footer links are 12px text stacked with a 12px gap (`Footer.tsx:13-19`), so they likely meet the spacing exception, but the tight pitch is worth verifying in the browser.

### Gaps (with file:line)

1. **The light palette is hand-duplicated.** It appears at `globals.css:61-87` (system) and `:89-113` (manual), and the comment at `:47` admits it. Two copies of 21 values will drift. `.on-light/.on-dark` repeats the same pattern (`:116-122`).
2. **There is no primitive layer.** Raw hex values sit directly in semantic slots. `#12bfe3` alone appears at `globals.css:17, 56, 132` and `FieldBackdrop.tsx:216`. `#090c1c` appears at `globals.css:10, 20` and is re-typed in `Hero.tsx:42, 69`. A rebrand means hunting for duplicates.
3. **Mixed tiers in one flat namespace.**
   - `header` and `menu` (`globals.css:20-21`) are component tokens.
   - `feature`, `brand`, and `brand-soft` (`:26-28`) are named by appearance or placement, not role.
   - `glow-b` uses a violet, `rgb(108 92 231)` at `:24`, that isn't in the core palette.
4. **Context modes disagree with the base mode.** `.theme-dark` sets `muted: #c3c8de` and `subtle: #959cbb` (`globals.css:129-130`), while the dark defaults are `#b3b9d2` and `#8189aa` (`:15-16`). This is undocumented, so it's unclear which is canonical.
5. **Off-system color sources.**
   - `Media.tsx:19-25` defines a five-tone placeholder palette, including amber and violet, that's not in the brand.
   - `Hero.tsx:108-127` hardcodes greens and blues for the fallback backdrop.
   - Tailwind's default palette is not reset (no `--color-*: initial`; [TW-theme]), so `bg-white/10` (`LogoGrid.tsx:11`) and any `bg-red-500` remain possible.
6. **The type scale is defined but not enforced.**
   - `type` has `display, h1, h2, h3, lead` (`primitives.tsx:38-44`). The comment promises `body · small` (`:33`), but neither is defined.
   - Pages hand-roll headings: `not-found.tsx:7`; `news/[slug]/page.tsx:49` (an h1 at `sm:text-5xl` against `type.h1`'s `sm:text-6xl`); `PageHeader.tsx:33` (`SplitSection` h2 ≠ `type.h2`); `contact/page.tsx:24,30,42`; `about/page.tsx:96-109`.
   - Off-scale sizes: `text-[13px]` (`Header.tsx:82,120,134`) and `text-[11px]` (`Footer.tsx:38`).
   - The scale isn't fluid. It jumps at breakpoints, while Figma suggests `clamp()` ([F-resp]).
7. **Spacing and width rhythm varies.**
   - Section padding: `Section` is `py-16 sm:py-20` (`primitives.tsx:158`), `SplitSection` is `py-20 sm:py-24` (`PageHeader.tsx:31`), and `PageHeader` is `py-20 sm:py-28` (`PageHeader.tsx:11`).
   - Container width: `Container` is 1360px (`primitives.tsx:9`), the header is 1440px (`Header.tsx:65`), and the hero re-implements its own container (`Hero.tsx:88`).
8. **Radius has unofficial values.** Plain `rounded` (4px) appears at `Header.tsx:140` and `news/[slug]/page.tsx:71-73`. `rounded-full` (pills and icon buttons) is used in `events/page.tsx:101`, `ThemeToggle.tsx:43`, and `Hero.tsx:77`, but isn't a documented token.
9. **Elements that conflict with the owner's constraints.**
   - Stats strip: `Sections.tsx:47-54`, with a hairline-topped big-number row.
   - Grid-line imagery: the `grid` motif, `Media.tsx:145-163`.
10. **Form focus replaces the global ring.** `focus:outline-none` with a 1px accent border (`ContactForm.tsx:11`) is a weaker indicator than the 2px ring at `globals.css:164-168`.
11. **Reduced motion is read only at mount.** `Hero.tsx:18` doesn't listen for preference changes. This is minor; the CSS reset covers CSS animations, but not the WebGL loop.
12. **`--font-sans` references another variable without `@theme inline`.** See `globals.css:30`. Tailwind warns that this can resolve unexpectedly ([TW-theme]). It works today only because `--font-inter` is set on `<html>`, the same element.
13. **Brand assets are raster only.** The wordmark exists only as PNG (`public/brand/*.png`, `Logo.tsx:3-4`). The OG image is a static JPG (`src/app/opengraph-image.jpg`, 1200×630). There is no vector master for print, decks, or posters, and no logo clear-space or minimum-size rules.
14. **No exportable tokens and no reference page.** Nothing machine-readable exists for Figma, decks, or other repos, and there is no page showing the system rendered in both themes.

## Recommended plan (prioritized)

| # | Step | Effort |
|---|---|---|
| 1 | **Contrast fixes.** Light `surface-2` → lighter (for example `#eceff6`), or keep the MediaCard hover from changing the background under accent text. Ghost border → `ink/60` or a `border-strong` token (≥3:1 both themes). Inputs get a `border-strong` token at ≥3:1 against surface and canvas, and keep the global focus ring. Give `.theme-brand` a muted value that reaches ≥4.5:1 on #0c5d78. Re-run the contrast script. | 0.5 day |
| 2 | **Token source of truth.** Add `tokens/primitives.tokens.json` (palette ramps: navy, cyan, teal, aqua, neutral, red; 8 and 16 radii; 4px spacing base; Inter; durations), `tokens/semantic.light.tokens.json` and `tokens/semantic.dark.tokens.json` (aliases only, e.g. `"text.secondary": "{neutral.300}"`), and `tokens/qubit-il.resolver.json` with a `theme` modifier (light/dark) plus a `surface` modifier (default/feature/brand/soft), replacing the hand-written `.theme-*` blocks ([DTCG-format], [DTCG-resolver]). | 1 day |
| 3 | **Generate CSS.** A small Node script (or Style Dictionary v4; note its partial 2025.10 support, [SD-dtcg]) emits `src/styles/tokens.css`. It produces `@theme` (dark defaults and static tokens), both light selectors written from one source (removing hand-duplication), the `.surface-*` context classes, and the `--field-*` vars. Add `--color-*: initial` so only brand colors exist ([TW-theme]). Wire it into `prebuild`, and add a CI check that the generated file is current. | 1 day |
| 4 | **Semantic naming pass.** Keep the short names developers already use, mapped to roles: `canvas, surface, surface-raised, border, border-strong, text, text-muted, text-subtle, action, on-action, action-hover, danger, focus`. Demote `header`/`menu` to component tokens, and rename `feature/brand/brand-soft` to `surface-feature/surface-brand/surface-soft`. Fold `glow-b` violet into the palette or drop it. Do it as one codemod commit. | 0.5 day |
| 5 | **Lock type and layout.** Add `body` and `small` to `type`, and make sizes fluid with `clamp()` ([F-resp]). Replace the hand-rolled headings and the `text-[13px]`/`[11px]` sizes listed in Gap 6. Use one section padding and one container width (decide 1360 vs 1440). Allow three radii only: `card` 8, `media` 16, `pill` full. Optionally add an ESLint rule banning arbitrary `text-[...]` and hex in `className`. | 0.5–1 day |
| 6 | **Component inventory (closed set).** Container, Section, SectionHeader, PageHeader, SplitSection, Button (primary/ghost), TextLink, Eyebrow, MediaCard, Media, LogoGrid, Field (input/select/textarea, extracted from `ContactForm`), Chip (from `events/page.tsx:101`), and Header/Footer. Each gets a one-line "use when" doc comment. Anything new needs a reason. Remove the stats strip and the `grid` motif (Gap 9). | 0.5 day |
| 7 | **`/design` reference page** (noindex). Render tokens from the generated CSS as swatches with live contrast ratios in both themes, plus the type scale, every component, and do/don't pairs (including the owner's avoid list). It is the living style guide Figma describes ([F-style], [F-ds]). | 0.5–1 day |
| 8 | **Brand assets.** Commission or vectorise the wordmark as SVG (single-color, using `currentColor`) and PDF. Define clear-space, minimum size, and on-dark/on-light rules. Swap `Logo.tsx` to the SVG. | External + 0.25 day |
| 9 | **Non-site templates.** Replace the static OG JPG with `opengraph-image.tsx` via `ImageResponse` (per the local Next docs, `node_modules/next/dist/docs/01-app/01-getting-started/14-metadata-and-og-images.md:258-347`), reading the same token JSON. Import `tokens/*.tokens.json` into Figma variables (DTCG import, [F-howto]) for deck, poster, and social templates. Use Figma modes for light and dark, and hide primitives from publishing ([F-arch]). | 1 day |
| 10 | **Governance (lightweight).** Token changes go only through PRs that touch `tokens/` and include a changelog line. The contrast script runs in CI. Review the style guide every 6–12 months ([F-arch], [F-style]). | Ongoing |

## Open questions for the owner

1. Should the canonical dark `muted/subtle` be the base values (`#b3b9d2/#8189aa`) or the `.theme-dark` values (`#c3c8de/#959cbb`)?
2. Container width: is it 1360px (content) or 1440px (header)? Or should the header align to content?
3. Is the violet glow (`glow-b`) part of the brand, or should it go?
4. Should the stats strip be removed or redesigned (for example, as prose or cards), given the avoid list?
5. Is there an original vector logo file, or does it need redrawing? Who approves logo usage rules?
6. Will Figma be used by non-developers for decks and posters? If so, the team needs a Figma plan that can publish variables ([F-vars]). Otherwise, templates could live in code (OG) plus static exports.
7. Target level: AA everywhere (recommended), or AAA for body text? Body text already passes AAA; links and labels don't in light mode.

## Sources

- [F-web] Figma, "What is web design": https://www.figma.com/resource-library/what-is-web-design/
- [F-hier] Figma, "What is visual hierarchy": https://www.figma.com/resource-library/what-is-visual-hierarchy/
- [F-type] Figma, "Typography in design": https://www.figma.com/resource-library/typography-in-design/
- [F-consist] Figma, "Consistency in design": https://www.figma.com/resource-library/consistency-in-design/
- [F-grid] Figma, "Web design grid layout": https://www.figma.com/resource-library/web-design-grid-layout-examples/
- [F-resp] Figma, "Responsive website design": https://www.figma.com/resource-library/responsive-website-design/
- [F-a11y] Figma, "Creating accessible and inclusive design": https://www.figma.com/resource-library/creating-accessible-and-inclusive-design/
- [F-tokens] Figma, "Design tokens": https://www.figma.com/resource-library/design-tokens/
- [F-arch] Figma, "Design token architecture": https://www.figma.com/resource-library/design-token-architecture/
- [F-howto] Figma, "How to use design tokens in Figma": https://www.figma.com/resource-library/how-to-use-design-tokens-in-figma/
- [F-ds] Figma, "Design system examples": https://www.figma.com/resource-library/design-system-examples/
- [F-style] Figma, "What is a style guide": https://www.figma.com/resource-library/what-is-a-style-guide/
- Figma, "Website color schemes" (only general contrast and brand advice; no rules): https://www.figma.com/resource-library/website-color-schemes/
- [F-vars] Figma Help, "Guide to variables in Figma": https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma
- [F-modes] Figma Help, "Modes for variables": https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables
- [DTCG-format] W3C DTCG, Design Tokens Format Module 2025.10 (Final CG Report, 28 Oct 2025): https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/ (living draft: https://www.designtokens.org/TR/drafts/format/)
- [DTCG-resolver] W3C DTCG, Design Tokens Resolver Module 2025.10: https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/
- W3C DTCG stable-release announcement: https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/
- [WCAG] W3C, WCAG 2.2 (Recommendation, 12 Dec 2024): https://www.w3.org/TR/WCAG22/
- [WCAG-contrast] W3C, Understanding 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- [WCAG-target] W3C, Understanding 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- [TW-theme] Tailwind CSS v4, Theme variables: https://tailwindcss.com/docs/theme
- Tailwind CSS v4, Dark mode: https://tailwindcss.com/docs/dark-mode
- [SD-dtcg] Style Dictionary, DTCG support (tool vendor's own docs): https://styledictionary.com/info/dtcg/
