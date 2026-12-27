# Qubit-IL — organization website

Next.js 16 (App Router, Cache Components) + Tailwind CSS 4. Content, links and assets were migrated from the previous qubit-il.com site (qubit-home-spark).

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
| Logo | `src/components/layout/Logo.tsx` (files in `public/brand/`: dark lettering for light mode, white for dark mode) |
| Ecosystem / partner / member logos | `src/content/ecosystem.ts` (white artwork in `public/images/ecosystem/`) |
| Old-site URL redirects | `next.config.ts` → `redirects()` |
| Inner pages (About, Ecosystem, Jobs, Programs, Events) | `src/app/<page>/page.tsx` |
| Privacy policy (template — get it reviewed) | `src/app/privacy/page.tsx` |

### Light / dark mode
The site follows each visitor's system setting; the sun/moon button in the header overrides it
(saved in the browser). Sections over imagery — the hero, the featured news panel, the blue tile —
stay dark in both modes via the `theme-dark` / `theme-brand` classes.

### Images and video
Put files in `public/images/` and set `src: "/images/your-file.jpg"` on any `media` entry in
`src/content/home.ts`. Without `src`, an abstract placeholder is drawn. Set `fit: "contain"` for banners with text, or
`position` to adjust cropping. The hero video is `public/video/hero.mp4`, set via `hero.video`.

### Publishing a news post
1. Create `src/content/news/<slug>.mdx` with the article body in Markdown.
2. Add an entry with the same `slug` to `src/content/news/index.ts`.

## Contact form
Submissions are validated on the server (`src/app/contact/actions.ts`, with a spam honeypot) and
emailed through [Resend](https://resend.com) (`src/lib/mail.ts`) to `CONTACT_INBOX`. Hit "Reply" to
answer the visitor. Without `RESEND_API_KEY`, development prints messages to the terminal; production
shows an error instead of silently dropping them.

| Env var | What |
|---|---|
| `RESEND_API_KEY` | Resend API key (required in production) |
| `MAIL_FROM` | Sender, on a domain verified in Resend. Default `Qubit-IL <noreply@qubit-il.com>` |
| `CONTACT_INBOX` | Where messages go. Default `contact@qubit-il.com` |
