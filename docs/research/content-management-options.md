# Ways to manage site content: a comparison

Research date: 2026-12-05. Answers wayfinder ticket [#4](https://github.com/Qubit-IL/qubit-il-organization-website/issues/4). This is a comparison, not a pick. Terms follow `GLOSSARY.md` (Admin, Editor, Partner, Guest Author, Article, Article Type, Event, Company, Job, Submission, Acknowledgement).

Starting point: this repo is a Next.js 16.4.6 site (App Router, Cache Components, MDX) on Vercel. Content lives in `src/content/*.ts` and `src/content/news/*.mdx`. There is no database and no auth. The contact form is a server action that emails through Resend.

Sources are primary (vendor docs, pricing pages, npm registry, the Next.js docs shipped in `node_modules/next/dist/docs/`). Package versions and peer ranges come from `npm view` on 2026-12-05. Prices are list prices on that date and may change.

## Summary

- **Per-record permissions decide most of this.** A Partner limited to their own Companies' Jobs, and a Guest Author limited to their own Articles, both need rules like "only rows where `company` is one of mine" or "only rows where `author` is me". Only **Payload** (access functions that return a query) and **our own database** (Postgres row-level security or checks in server code) do this on a free or cheap tier. **Sanity** can do it only on Enterprise. No Git-based CMS can, because anyone who may log in can write to the whole repo.
- **Git-based CMSs are the cheapest fit for staff-only content.** Keystatic, TinaCMS, Decap and Sveltia all write the existing files, cost $0 to about $30 a month, and need no database. They cannot hold Submissions, and a change goes live only after a Vercel rebuild.
- **Hosted headless CMSs give the best Editor UX with the least building.** Their permission models are per-type unless you pay for Enterprise (Sanity, Contentful). Sanity Growth has a built-in Contributor role, which can write drafts but cannot publish, at $15 per seat per month.
- **Payload is the only off-the-shelf option that covers every criterion.** It runs inside this Next.js app, stores data in our own Postgres, is MIT-licensed, and has query-based access control and drafts. Its costs: the admin panel's compatibility with `cacheComponents` is "not guaranteed" by Payload, and there is no built-in approval inbox (that is Enterprise).
- **Own database plus a purpose-built admin matches the old site's model** (Supabase with RLS). It fits every requirement exactly and is cheap to run ($0 to $25 a month), but every editing screen, image gallery and draft flow has to be built and maintained.
- **Mixing approaches is realistic.** A Git-based CMS for Editor content (Events, Articles, programs) plus a small database for Jobs, Guest Author drafts and Submissions splits the problem along the permission line.

## The requirements

From issue #4 and the map (#1):

1. **Editor UX.** Non-developer Editors publish without Git or a developer.
2. **Per-record permissions.** A Partner manages only their own Companies' Jobs. A Guest Author manages only their own Articles.
3. **Approval.** Guest Author drafts go live only after an Editor approves them.
4. **Image galleries.** For example, an Event's photos.
5. **Submissions.** Contact messages and launchpad applications are stored somewhere Editors can read them.
6. **Next.js 16 on Vercel.** A change is live within about a minute.
7. **Cost.** 1 Admin, 1 to 3 Editors, plus some Partners and Guest Authors, and a few changes a week.

## Comparison table

Legend: **Yes** = built in. **Partial** = possible with limits or custom work. **No** = not supported. **?** = not verified.

| | Editor UX without Git | Per-record perms (Partner → own Jobs, Guest Author → own Articles) | Draft + approval | Image galleries | Submissions | Next 16 / Vercel, live in ~1 min | Cost at our size |
|---|---|---|---|---|---|---|---|
| **Keystatic** (Cloud) | Yes, via Keystatic Cloud | No | Partial: branches, merged by someone with repo rights | Yes: images in repo | No, needs a separate store | Yes, but each change triggers a rebuild | $0 for 3 users; Pro from $10/mo + $5 per extra user |
| **TinaCMS** (TinaCloud) | Yes, visual editing | No | Partial: editorial workflow (PR per change) on paid plans | Yes | No | Yes; rebuild per change | Free: 2 users; Team $24–29/mo for 3–10 users |
| **Decap CMS** (+ Decap Turbo) | Yes, with Turbo or Git Gateway | No: Turbo custom roles are per collection | Yes: Draft / In review / Ready, PR per entry | Yes | No | Yes; rebuild per change | Turbo Free: 1 seat; Pro €19/mo for 5 seats |
| **Sveltia CMS** | No: editors sign in with a GitHub/GitLab account or token | No | Yes: editorial workflow on GitHub/GitLab/Forgejo | Yes | No | Yes; rebuild per change | $0 (MIT) |
| **Sanity** | Yes: hosted Studio | Enterprise only: content resources with GROQ filters | Growth: Contributor role can write drafts, not publish | Yes: hosted assets | Partial: can write documents through the API, but it's a content store | Yes: `next-sanity` supports Next 16; publish webhook → `revalidateTag` | Free: 20 seats, admin and viewer roles only; Growth $15 per seat per month |
| **Contentful** | Yes | ? Not on Free/Lite; Enterprise "custom roles" | Workflows on Lite and above | Yes | Partial, as Sanity | Yes: webhook → revalidate | Free: 10 users, 2 roles; Lite $300/mo |
| **Payload** (in this app, on Postgres) | Yes: admin panel at `/admin` | Yes: access functions return a query | Yes for drafts and "only Editors publish"; approval inbox is Enterprise | Yes: upload collections + Vercel Blob | Yes: a Submissions collection | Partial: supports Next ≥16.4.5; `cacheComponents` "may work"; `updateTag` on save | $0 licence + Postgres ($0–25/mo) + Blob (free tier) |
| **Own DB + built admin** (e.g. Neon/Supabase Postgres + Better Auth/Clerk) | Partial: as good as we build it | Yes: RLS or server checks | Yes, but we build it | Partial: build upload + gallery UI | Yes | Yes: server actions + `updateTag`, live instantly | ~$0–25/mo Postgres; auth $0 (Better Auth) or Clerk free/$25/mo |

## Git-based CMSs

A Git-based CMS edits the content files in the repo and commits them. That fits today's `src/content` files, but content stays a build input: every publish is a commit followed by a Vercel deploy. "Live within a minute" then depends on build time, which this note did not measure (see "Not verified").

None of them knows who "owns" a record. Login is either "has access to the repo" or "is a member of the team", so a Partner or Guest Author who can log in can change any file the CMS exposes. Submissions don't belong in a Git repo (personal data in history, one commit per form send), so they would need a separate store.

### Keystatic

- **Model.** In GitHub mode, users log in at `/keystatic` with GitHub and "will need `write` access to this repository". The UI can create and switch branches, optionally restricted by `branchPrefix` ([Keystatic: GitHub mode](https://keystatic.com/docs/github-mode)).
- **Editors without GitHub.** Keystatic Cloud lets team members edit "without needing a GitHub account". Free covers up to 3 users per team. Pro "starts at $10/month" plus $5 a month per user beyond 3, and adds Cloud Images ([Keystatic Cloud](https://keystatic.com/docs/cloud)).
- **Permissions.** "User access is set at the team level." No roles are described ([Keystatic Cloud](https://keystatic.com/docs/cloud)). There is no per-type or per-record permission.
- **Approval.** No built-in workflow. Branches give a manual "draft on a branch, someone merges" flow.
- **Images.** The image field stores files in the repo, in a directory per entry, with configurable `directory` and `publicPath` ([Keystatic: image field](https://keystatic.com/docs/fields/image)). A gallery would be an array of image fields. That nesting is not confirmed on the image-field page.
- **Next 16.** `@keystatic/next@5.0.5` declares `next >=14`. `@keystatic/core@0.6.10` is still pre-1.0 (npm, 2026-12-05).

### TinaCMS

- **Model.** Visual editing over Markdown/MDX/JSON in the repo. On TinaCloud, saving from a protected branch creates a branch and a pull request, and "publishing" means merging it on GitHub ([TinaCloud editorial workflow](https://tina.io/docs/tinacloud/editorial-workflow)). The feature is "available on select paid plans".
- **Pricing** ([tina.io/pricing](https://tina.io/pricing)): Free has 2 users and 3 roles. Team is $24/project/month annually ($29 monthly) with 3 users included, up to 10. Business is $249–299/month. Enterprise is custom, with "unlimited (beta)" roles and custom editorial workflow. The page lists extra-seat prices inconsistently ($90/yr versus $9/mo).
- **Permissions.** Three fixed roles below Enterprise. Per-record permissions are not described.
- **Self-hosted.** One serverless function on Vercel, with a database adapter (Postgres or MongoDB, used as an index), a Git provider and an auth provider (default Auth.js). Modules are replaceable, so a custom auth provider could in theory add per-user rules. No docs show how ([Tina self-hosted](https://tina.io/docs/self-hosted/overview)). Self-hosting loses Git-backed media, runtime branch switching and search ([Tina FAQ](https://tina.io/docs/introduction/faq)).
- **Versions.** `tinacms@3.15.2`, `@tinacms/cli@4.0.5`, React 18.3–19 (npm).

### Decap CMS (with Decap Turbo)

- **Model.** A single-page admin (`/admin`) configured by `config.yml`. With `publish_mode: editorial_workflow`, "Save draft" commits to a `cms/<collection>/<slug>` branch and opens a PR, and "Approve and publish" merges it. Statuses are Draft, In review and Ready ([Decap: editorial workflows](https://decapcms.org/docs/editorial-workflows/)). The docs don't say whether some users can be stopped from publishing.
- **Editors without Git accounts.** Possible through Git Gateway (Netlify Identity) or the hosted Decap Turbo, which lets editors "skip Git host accounts entirely" ([Decap: choosing a backend](https://decapcms.org/docs/choosing-a-backend/)).
- **Decap Turbo pricing** ([decapcms.org/turbo](https://decapcms.org/turbo/)): Free is 1 site and 1 seat. Pro is €19/month with 5 seats, then €6 per seat. Custom roles are a €19/month add-on on Pro and can "define named per-collection roles, or a per-member custom override". That is per collection (for example "Jobs only"), not per record (for example "only Company X's Jobs").
- **Versions.** `decap-cms-app@3.19.0`, React 18/19 (npm).

### Sveltia CMS

- A modern, Decap-compatible rewrite, MIT-licensed. Version `@sveltia/cms@5.5.0` was released 2026-12-05 (npm, [GitHub](https://github.com/sveltia/sveltia-cms)).
- Editorial workflow is supported (Draft / In Review / Ready), but "the GitHub, GitLab or Gitea/Forgejo backend must be used" ([Sveltia: editorial workflow](https://sveltiacms.app/en/docs/workflows/editorial)). So every Editor needs a Git host account. That fails the "without Git" requirement in spirit: they never see Git, but they must hold a GitHub login with write access.
- No roles or per-record permissions were found.

## Hosted headless CMSs

These store content in the vendor's cloud. The site reads it through an API and revalidates on a publish webhook. With Cache Components that means `cacheTag` on the fetch plus a Route Handler calling `revalidateTag(tag, 'max')` ([Next docs: Revalidating](https://nextjs.org/docs/app/getting-started/revalidating), local copy `node_modules/next/dist/docs/01-app/01-getting-started/09-revalidating.md`). Content can be live seconds after publish, with no rebuild.

### Sanity

- **Pricing** ([sanity.io/pricing](https://www.sanity.io/pricing)):
  - Free: $0, 20 seats, 2 roles (Administrator, Viewer), 10k documents, 100 GB assets and bandwidth.
  - Growth: $15 per seat per month, up to 50 seats, 5 roles (adds Editor, Developer, Contributor), 25k documents, scheduled drafts, comments and tasks.
  - Enterprise: custom price, custom roles and "content releases".
  - Our size on Growth, counting Admin, 3 Editors and some Partners and Guest Authors as paid seats: roughly $15 × 6–15 = **$90–225 a month** (estimate).
- **Roles** ([Sanity: roles](https://www.sanity.io/docs/user-guides/roles)). Contributor "can write but not publish documents", which is exactly the Guest Author draft-then-approve shape. But Contributor can edit drafts of **all** documents, not just their own.
- **Per-record limits** need "content resources", GROQ filters on a custom role, which is Enterprise only. Filters can use `user::attributes()`, for example `branch == user::attributes().branch`, so "Jobs whose company matches the Partner's attribute" looks expressible. Caveats from the same page: filters can't dereference, and permissions are additive, so a Partner who also holds Viewer or Editor keeps the broader access.
- **Revalidation.** GROQ-powered webhooks fire only on publish, not on draft edits, and retry twice ([Sanity: webhooks](https://www.sanity.io/docs/content-lake/webhooks)).
- **Next 16.** `next-sanity@13.5.2` peers `next ^16.0.0-0` and `sanity ^5.29 || ^6 || ^7` (npm). Studio can be embedded at a route in this app or hosted by Sanity.
- **Submissions.** These could be written as documents with a server-side write token, but they would count against document quotas and mix Visitor personal data into the content store. Workable, not natural.

### Contentful

- **Pricing** ([contentful.com/pricing](https://www.contentful.com/pricing/)):
  - Free: 10 users, 2 roles, 10k records, no workflows.
  - Lite: $300/month, 20 users, 3 roles, up to five workflows in a Lite space.
  - Enterprise: custom users and roles.
  - "Custom roles and permissions" and "tag-based permissions" are listed, but the page doesn't show which plan includes them.
- **Per-record permissions.** Not documented on the pricing page. Effectively Enterprise. Not verified further.
- At $300 a month minimum for workflows, it's an order of magnitude above the other options for our size.

### Payload (self-hosted inside this Next.js app)

Payload is not hosted SaaS. It installs into the existing Next.js app (admin at `/admin`, a route group for the site) and stores data in our own Postgres. It is listed here because it plays the "headless CMS" role.

- **Licence.** MIT ([LICENSE.md](https://github.com/payloadcms/payload/blob/main/LICENSE.md)). Version `payload@3.94.2` (npm, 2026-12-05).
- **Next 16 fit.** `@payloadcms/next@3.94.2` peers `next >=16.4.5 <17` (we're on 16.4.6). Payload's install docs warn that `cacheComponents` "may work" with the admin panel, but full compatibility isn't guaranteed ([Payload: installation](https://payloadcms.com/docs/getting-started/installation)). This repo uses Cache Components, so this is a real risk to test. It is not verified here.
- **Per-record permissions.** Access control runs per operation (create, read, update, delete) at collection, global and field level. Access functions may return a `Where` query instead of a boolean, which limits the operation to matching documents ([Payload: access control](https://payloadcms.com/docs/access-control/overview), [collection access](https://payloadcms.com/docs/access-control/collections)). For example:
  - "Jobs where `company` is in the Partner's Companies"
  - "Articles where `author` is me"

  Payload's own example of this is "restricting a user to only be able to see their own orders". The docs don't show the exact "author equals user" snippet, so the syntax is inferred from the documented `Where` return.
- **Drafts and approval.** Drafts add `_status` (draft/published). An `update` rule can restrict non-Editors to `_status: 'draft'`, and then "the Admin UI automatically hides the Publish and Unpublish buttons" ([Payload: drafts](https://payloadcms.com/docs/versions/drafts)). That gives "Guest Author saves drafts, Editor publishes" with no custom UI. A review queue with notifications ("Publishing Workflows") is an Enterprise feature ([payloadcms.com/enterprise](https://payloadcms.com/enterprise)). Without it, Editors would find pending drafts through a filtered list view.
- **Images.** Upload collections plus storage adapters (Vercel Blob, S3 and others). On Vercel, "server uploads are limited with 4.5MB", so you enable `clientUploads` ([Payload: storage adapters](https://payloadcms.com/docs/upload/storage-adapters)). Galleries are an array or relationship field of uploads.
- **Submissions.** A natural fit: a `submissions` collection that only Editors can read, created from the existing server action through the Local API.
- **Live in a minute.** Saves happen in-process, so an `afterChange` hook can call `revalidateTag` / `updateTag`. Content is live immediately.
- **Cost.** Licence $0. Postgres on Neon Free ($0, 1 GB per project) or Supabase Pro ($25/month); see "Own database" for limits. Vercel Blob free tier on Hobby is 1 GB storage and 10 GB transfer ([Vercel Blob pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing)).
- **Ownership.** Payload brings its own users and auth (the `users` collection), which partly answers the open "Identity and accounts" question on the map.

## Own database plus a purpose-built admin

This is the old site's model (Supabase Postgres + RLS + Supabase Auth; roles admin/moderator/blogger/partner) rebuilt inside this Next.js app.

- **Database options.**
  - Neon Free: $0, 1 GB storage per project, 100 CU-hours per project per month, scale-to-zero after 5 minutes of inactivity. Neon Launch is pay-as-you-go at $0.106 per CU-hour and $0.35 per GB-month, with no minimum ([neon.com/pricing](https://neon.com/pricing)).
  - Supabase Free: 500 MB database, 1 GB file storage, 50k auth MAU, but "free projects are paused after 1 week of inactivity". Pro is from $25/month with no pausing ([supabase.com/pricing](https://supabase.com/pricing)).
- **Per-record permissions.** Postgres RLS expresses them directly, for example `using ((select auth.uid()) = user_id)` ([Supabase: RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)). Alternatively, check ownership in server actions. Supabase RLS also works with Clerk session tokens as a third-party provider ([Supabase: Clerk](https://supabase.com/docs/guides/auth/third-party/clerk)).
- **Auth options.**
  - **Better Auth** (`better-auth@1.7.29`, peers Next 14–16) runs in-app on our database. It has an admin plugin (roles, create user, set role, ban, impersonate; [docs](https://www.better-auth.com/docs/plugins/admin)) and an organization plugin (members, invitations, custom resource/action permissions; [docs](https://www.better-auth.com/docs/plugins/organization)). An organization per Company could model "Partner represents Companies". Its licence was not confirmed on those pages.
  - **Clerk** (`@clerk/nextjs@7.12.0`, peers Next ^16.0.10). Free: 50k monthly retained users, Organizations up to 20 members, Admin/Member roles and custom permissions. MFA needs Pro ($25/month, or $20 billed annually) ([clerk.com/pricing](https://clerk.com/pricing)). The map wants MFA for Admin and Editors.
  - **Supabase Auth**, as before.
- **Drafts and approval, galleries, Submissions.** All fit the data model directly, but each needs its own screens: a list, an editor form with a rich-text/MDX field, an image uploader to Vercel Blob or Supabase Storage, gallery ordering, a pending-approval queue, and a Submissions inbox.
- **Live in a minute.** Server actions write, then `updateTag`. Live immediately.
- **Cost.** About $0–25/month for infrastructure. The real cost is build and maintenance time for the admin UI, which the CTO would own.

## Mixed option worth considering

The permission line splits the content cleanly:

- **Staff-only content** (Events, staff Articles, programs, about, ecosystem Companies) needs only "Editor can edit everything". A Git-based CMS fits it, and it is closest to today's files.
- **Outside-user content and inbound data** (Partners' Jobs, Guest Author drafts, Submissions) needs per-record rules, approval and storage outside Git. A small database plus purpose-built screens fits them.

Trade-off: two systems and two logins for Editors, and Editors approve Guest Author Articles in one place but edit staff Articles in another. Payload or a full own-database admin avoid this split by putting everything in one place.

## Key trade-offs

- **Payload versus own build.** Both store data in our Postgres with exact per-record rules. Payload gives the admin UI, drafts, uploads and auth for free. In exchange we take on a large dependency, its uncertain Cache Components compatibility, and its UX conventions. Own build is fully tailored but every screen is our code.
- **Hosted CMS polish versus per-record rules.** Sanity has the best ready-made Editor UX and a Contributor (draft-only) role. Per-record rules are Enterprise. Below Enterprise, a Partner or Guest Author with access could edit any document of the types they can reach.
- **Git-based simplicity versus everything outside Editor content.** It costs nearly nothing and keeps content in the repo. But it handles neither Partners, Guest Authors nor Submissions, and every publish waits for a deploy.
- **Live speed.** Database-backed options (Payload, own build, hosted CMS via webhook) are live in seconds. Git-based options are live after a full Vercel build.

## Not verified

- **Vercel build time for this site,** which decides whether Git-based publishing meets "live within about a minute". Check recent deployment durations in Vercel.
- **Payload admin under `cacheComponents: true`** on Next 16.4.6. Payload's own docs say "may work". Needs a spike.
- **Payload per-document `Where` access examples.** The docs pages fetched describe query-returning access and the "own orders" use case but show no exact owner snippet.
- **Keystatic galleries:** whether an image field nests inside `fields.array` (the image-field page doesn't say).
- **Contentful:** which plan includes custom roles and per-entry permissions.
- **Sanity Enterprise price,** and whether Contributor-role users can be limited to their own drafts below Enterprise (the docs suggest not).
- **Decap Turbo:** whether a role can be denied the "publish" step.
- **Better Auth licence,** not shown on the plugin pages fetched.
- **TinaCMS:** which paid plan first includes the editorial workflow (the pricing page shows it on Team; the workflow page says "select paid plans").
- **Strapi and Directus** were not surveyed. Both are self-hostable headless CMSs with per-record permission features, but neither runs as part of a Next.js app on Vercel; they need a separate server.
