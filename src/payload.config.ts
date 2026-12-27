import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { resendAdapter } from "@payloadcms/email-resend";
import { payloadTotp } from "payload-totp";
import sharp from "sharp";
import { lexicalEditor } from "@payloadcms/richtext-lexical";

import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { TeamMembers } from "./payload/collections/TeamMembers";
import { Events } from "./payload/collections/Events";
import { Companies } from "./payload/collections/Companies";
import { Jobs } from "./payload/collections/Jobs";
import { AuditLog } from "./payload/collections/AuditLog";
import { jobs } from "./payload/jobs";
import { withScheduledPublish } from "./payload/jobs/scheduled-publish";
import { MAIL_FROM_ADDRESS, MAIL_FROM_NAME, withPlainText } from "./payload/accounts/emails";
import { terminalEmailAdapter } from "./payload/accounts/terminal-email";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Neon's database addresses say `sslmode=require`. The Postgres client already treats that as
 * `verify-full` (checks the server's certificate) and warns on every start that this will change in its
 * next major version. Saying `verify-full` outright keeps today's behaviour and the warning away.
 */
const databaseUrl = process.env.DATABASE_URL?.replace(/([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/, "$1verify-full");

// withScheduledPublish: scheduled publishes run as the person who scheduled them (see that file).
export default withScheduledPublish(buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    // Themed from the site's design tokens (`npm run tokens` writes src/app/(payload)/admin-theme.css).
    // The person can still pick light or dark in their account; "auto" follows the system setting.
    meta: {
      titleSuffix: " · Qubit-IL",
      icons: [{ rel: "icon", type: "image/png", url: "/icon.png" }],
    },
    components: {
      graphics: {
        Logo: "/payload/admin/graphics#AdminLogo",
        Icon: "/payload/admin/graphics#AdminIcon",
      },
      providers: [
        // Inter, and the theme following the system setting while a page is open.
        "/payload/admin/AdminTheme#AdminTheme",
        // Create New on Events makes the draft through the API, then opens it (see the file for why).
        "/payload/admin/FreshCreate#FreshCreate",
        // Sends an Admin or Editor without an authenticator app to set one up (payload-totp's screen).
        "/payload/admin/MfaSetupGate#MfaSetupGate",
      ],
      views: {
        // /admin/invite/<token>, where an invite email's link lands: a welcome, the person's email, and the
        // set-password form. The path is a prefix, not "/invite/:token": Payload lets logged-out people
        // into a custom view only when its path matches as plain text.
        invite: { Component: "/payload/admin/InviteView#InviteView", path: "/invite", meta: { title: "Your invite" } },
      },
    },
  },
  collections: [Users, Media, TeamMembers, Events, Companies, Jobs, AuditLog],
  // Rich text (Payload's Lexical editor). Each rich-text field narrows the tools it offers.
  editor: lexicalEditor(),
  // Queued tasks, run every 15 minutes by a Vercel Schedule carrying CRON_SECRET (see src/payload/jobs).
  jobs,
  i18n: {
    translations: {
      // The reset screen serves both an invite and "Forgot password?", so its heading, button and tab title
      // say neither. This key is used only on that screen.
      en: {
        authentication: { resetPassword: "Set your password" },
        // The account screen's language and theme section; people here don't know the name Payload.
        general: { payloadSettings: "Settings" },
      },
    },
  },
  secret: process.env.PAYLOAD_SECRET || "",
  // Invites and password resets through Resend. Without a key: on a laptop each email is printed in full in
  // the terminal; on Vercel, Payload's fallback logs only the address and subject (no links in the logs).
  email: process.env.RESEND_API_KEY
    ? withPlainText(
        resendAdapter({ apiKey: process.env.RESEND_API_KEY, defaultFromAddress: MAIL_FROM_ADDRESS, defaultFromName: MAIL_FROM_NAME }),
      )
    : process.env.VERCEL
      ? undefined
      : withPlainText(terminalEmailAdapter),
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({
    pool: { connectionString: databaseUrl },
    migrationDir: path.resolve(dirname, "payload/migrations"),
    // Schema changes only ever go through migrations: `npm run migrate:create`, applied by `payload migrate`
    // before `next dev` and `next build`. No dev-mode push, so the dev branch never drifts from the migrations.
    push: false,
  }),
  sharp,
  plugins: [
    // Public Blob store for site images. Without a token (tests, local runs without Blob) files go to local disk instead.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      token: process.env.BLOB_READ_WRITE_TOKEN,
      // Image URLs point straight at the Blob CDN rather than through Payload: these files are public.
      collections: { media: { disablePayloadAccessControl: true } },
      // Browser uploads straight to Blob, past Vercel's 4.5 MB request limit.
      clientUploads: true,
      // Same schema with or without a token, so migrations match every environment.
      alwaysInsertFields: true,
    }),
    // Codes from an authenticator app. Must stay last: it adds to every collection.
    payloadTotp({
      collection: "users",
      // Its wrapper would refuse every logged-out request, breaking public pages. Instead `can()` refuses
      // everything but the person's own account while they owe a code, and only some Roles need one.
      disableAccessWrapper: true,
      totp: { issuer: "Qubit-IL" },
    }),
  ],
}));
