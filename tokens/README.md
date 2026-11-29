# Qubit-IL design tokens

This folder is the one source for Qubit-IL's colors, radii and font. The website reads them, and so can social images, decks and posters. The files follow the W3C Design Tokens format (DTCG 2025.10), so Figma and other token tools can import them.

| File | What it holds |
|---|---|
| `primitives.tokens.json` | The raw palette (navy, neutral, cyan, teal, aqua, red), the radii and the font. Components never use these directly. |
| `theme.dark.tokens.json` | Semantic roles such as `canvas`, `ink`, `muted` and `accent`, pointing at primitives. Dark is the default theme. |
| `theme.light.tokens.json` | Only the roles that change in light mode. |
| `surface.*.tokens.json` | Sections that look the same in both themes: `.theme-dark`, `.theme-highlight` (teal tile) and `.theme-highlight-soft` (aqua tile). |
| `qubit-il.resolver.json` | How the files stack: primitives, then the dark base, then the theme, then the surface. |

## Changing a token

1. Edit the JSON. A color value is `{ "colorSpace": "srgb", "components": [r, g, b], "hex": "#…" }`, with the components running from 0 to 1. If you change `hex`, `npm run tokens:check` prints the matching `components`.
2. Run `npm run tokens`. It regenerates `src/app/tokens.css` (the Tailwind theme with the light/dark/surface blocks) and `src/design/tokens.ts` (the same values for code that can't read CSS, such as image generation and WebGL).
3. `npm run build` runs `tokens:check` first. The build fails if the generated files are stale or if any text/background pair drops below WCAG 2.2 AA: 4.5:1 for text, 3:1 for input and button borders.

Never edit the two generated files by hand.

## Roles at a glance

| Role | Use for |
|---|---|
| `canvas` / `surface` / `surface-2` | The page background, cards, and raised or hovered cards. |
| `ink` / `muted` / `subtle` | Primary, secondary and tertiary text. |
| `line` | Decorative hairlines and dividers. |
| `line-strong` | Borders people have to see, such as inputs and outline buttons. |
| `accent` / `accent-ink` / `accent-hover` | Buttons, links and small labels, and the text on accent buttons. |
| `panel` | Always-dark featured panels and logo bands. Pair with `.theme-dark`. |
| `highlight` / `highlight-soft` | The teal and aqua highlight tiles. Pair with `.theme-highlight` / `.theme-highlight-soft`. |
| `glow-start` / `glow-end` | The soft glow behind page headers. |
| `danger` | Form errors. |
| `field.*` | The hero's quantum-field animation. |

Tailwind's stock palette is switched off, so classes like `bg-white` or `text-blue-500` don't exist. Use the roles above (`bg-canvas`, `text-muted`, `border-line-strong`, and so on).
