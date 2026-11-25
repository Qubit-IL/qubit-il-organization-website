# Quantum Forward — organization website

Next.js 16 (App Router, Cache Components) + Tailwind CSS 4. All content is placeholder; swap in your own.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build check
```

## Where to edit things

| What | File |
|---|---|
| Org name, email, nav menus, footer links | `src/config/site.ts` |
| Colors, fonts, corner radius (brand theme) | `src/app/globals.css` — dark values in `@theme`, light values in the two `LIGHT` blocks |
| Landing page text, links, images | `src/content/home.ts` |
| Logo | `src/components/layout/Logo.tsx` |
| Inner pages | `src/app/<page>/page.tsx` |
| Privacy policy (template — get it reviewed) | `src/app/privacy/page.tsx` |

### Light / dark mode
The site follows each visitor's system setting; the sun/moon button in the header overrides it
(saved in the browser). Sections over imagery — the hero, the featured news panel, the blue tile —
stay dark in both modes via the `theme-dark` / `theme-brand` classes.

### Images and video
Put files in `public/images/` and set `src: "/images/your-file.jpg"` on any `media` entry in
`src/content/home.ts`. Without `src`, an abstract placeholder is drawn. For the hero video, put an
`.mp4` in `public/video/` and set `hero.video`.

### Publishing a news post
1. Create `src/content/news/<slug>.mdx` with the article body in Markdown.
2. Add an entry with the same `slug` to `src/content/news/index.ts`.

## Contact form
Submissions are validated on the server (`src/app/contact/actions.ts`) and include a spam honeypot.
Email delivery is **not connected yet**: in development, messages are printed to the terminal; in
production the form reports an error until a provider is wired up in `src/lib/mail.ts`.
