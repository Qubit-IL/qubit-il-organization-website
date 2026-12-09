import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import sharp from "sharp";

import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { TeamMembers } from "./payload/collections/TeamMembers";
import { AuditLog } from "./payload/collections/AuditLog";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Users, Media, TeamMembers, AuditLog],
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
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
  ],
});
