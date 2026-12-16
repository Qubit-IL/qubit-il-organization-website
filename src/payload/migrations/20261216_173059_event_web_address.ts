import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events" ADD COLUMN "generate_slug" boolean DEFAULT true;
  ALTER TABLE "_events_v" ADD COLUMN "version_generate_slug" boolean DEFAULT true;`)
  // Payload remakes the web address from the title on every save while this is on. Existing Events that are
  // published or already have an address keep theirs: turning it on for them would change live links.
  await db.execute(sql`
   UPDATE "events" SET "generate_slug" = false WHERE "_status" = 'published' OR "slug" IS NOT NULL;
  UPDATE "_events_v" SET "version_generate_slug" = false WHERE "version__status" = 'published' OR "version_slug" IS NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events" DROP COLUMN "generate_slug";
  ALTER TABLE "_events_v" DROP COLUMN "version_generate_slug";`)
}
