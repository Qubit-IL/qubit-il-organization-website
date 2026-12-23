import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_companies_startup_tier" AS ENUM('leap-graduate', 'emerging-startup');
  CREATE TYPE "public"."enum__companies_v_version_startup_tier" AS ENUM('leap-graduate', 'emerging-startup');
  ALTER TABLE "companies" ADD COLUMN "startup_tier" "enum_companies_startup_tier";
  ALTER TABLE "companies" ADD COLUMN "leap_cohort" numeric;
  ALTER TABLE "_companies_v" ADD COLUMN "version_startup_tier" "enum__companies_v_version_startup_tier";
  ALTER TABLE "_companies_v" ADD COLUMN "version_leap_cohort" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "companies" DROP COLUMN "startup_tier";
  ALTER TABLE "companies" DROP COLUMN "leap_cohort";
  ALTER TABLE "_companies_v" DROP COLUMN "version_startup_tier";
  ALTER TABLE "_companies_v" DROP COLUMN "version_leap_cohort";
  DROP TYPE "public"."enum_companies_startup_tier";
  DROP TYPE "public"."enum__companies_v_version_startup_tier";`)
}
