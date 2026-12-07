# Payload CMS inside this app as the single store for everything that changes at runtime

Everything that changes at runtime lives in Payload CMS, installed into this Next.js app and deployed with it as one Vercel project. That covers the six content types, Submissions, people's accounts, their Roles and direct Permissions, Company Rep ↔ Company links, and the audit trail. The admin panel is served at `/admin`. Programs and Home/About copy stay in code. Data lives in one Neon Postgres database (free plan, with a production branch and a dev branch). Files live in Vercel Blob: a public store for site images, and a private store for Submission files, which are served only after a Permission check.

We chose this because #4 left only two options that check permissions per record below Enterprise pricing: Payload, or our own database with a custom admin. Payload's access functions run on the server for every operation, and they can limit a query to the records a person may touch. That meets ADR 0001 without building an admin UI, auth, uploads and an API for 1–3 Editors. Putting it inside this app, rather than in a separate deployment, keeps one codebase and one deploy. It also lets public pages read through the Local API with no network hop.

## Considered Options

- **Our own database with a custom admin**: rejected. It gives full control, but we would build and maintain everything Payload already gives us.
- **A mix** (content in a CMS, Submissions and Jobs in our own tables): rejected. It means two places that decide who can do what, which works against the central model in ADR 0001.
- **Payload as a separate deployment**: rejected. Public pages would read over HTTP, and we would keep two deploys in step.
- **Reading the database on every request**: rejected in favour of cached pages that are refreshed on save.

## Consequences

- **One permission function.** Access functions and save hooks both call one `can(user, permission, record)` function. Status changes such as take-down, restore and close are checked in hooks, because Payload's access control only knows read, create, update and delete.
- **A hard rule for server code.** Payload's Local API skips access checks by default. Every call made on a person's behalf, from server actions, custom admin views or the AI assistant, must pass `user` and `overrideAccess: false`, through one wrapper. Only public reads of published records may skip it.
- **Fresh permissions on every request.** Payload loads the user from the database on each request, and no Role is put into the login token (`saveToJWT` stays off for those fields).
- **Freshness.** Pages stay cached. After-save and after-delete hooks refresh the pages that show the changed record, so changes appear within seconds.
- **History.** An `audit-log` collection only the Admin can read and nobody can edit, plus Payload versions on Articles, Events, Jobs and Companies.
- **Accounts.** One Payload users collection holds all Roles, so Identity starts from Payload's built-in accounts.
- **Our own private-file adapter.** Payload's official Vercel Blob adapter supports public files only (as of 3.94), so we write one.
- **Backups.** We rely on Neon's 6-hour restore and Payload versions for now. A document that is deleted and not noticed within 6 hours can't be recovered.
- **The AI assistant (#10).** It acts through the same Local API as the logged-in person, so it can't exceed their Permissions.
- **Admin styling.** The admin theme is generated from the site's design tokens. Its layout and controls stay Payload's.
