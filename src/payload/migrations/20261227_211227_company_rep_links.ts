import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'companies.read:linkedCompanies' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'companies.update:linkedCompanies' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.read:linkedCompanies' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.create:linkedCompanies' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.update:linkedCompanies' BEFORE 'media.create:all';
  CREATE TABLE "users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"companies_id" integer
  );
  
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_companies_fk" FOREIGN KEY ("companies_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_rels_order_idx" ON "users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "users_rels" USING btree ("path");
  CREATE INDEX "users_rels_companies_id_idx" ON "users_rels" USING btree ("companies_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_rels" CASCADE;
  ALTER TABLE "users_permissions" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_users_permissions";
  CREATE TYPE "public"."enum_users_permissions" AS ENUM('team-members.read:all', 'team-members.create:all', 'team-members.update:all', 'team-members.delete:all', 'events.read:all', 'events.create:all', 'events.update:all', 'events.delete:all', 'companies.read:all', 'companies.create:all', 'companies.update:all', 'companies.delete:all', 'jobs.read:all', 'jobs.create:all', 'jobs.update:all', 'jobs.takeDown:all', 'jobs.delete:all', 'media.create:all', 'media.update:all', 'media.delete:all', 'media.uploadSvg:all', 'users.read:own', 'users.update:own', 'users.read:all', 'users.create:all', 'users.update:all', 'users.delete:all', 'users.manageAccess:all', 'audit-log.read:all');
  ALTER TABLE "users_permissions" ALTER COLUMN "value" SET DATA TYPE "public"."enum_users_permissions" USING "value"::"public"."enum_users_permissions";`)
}
