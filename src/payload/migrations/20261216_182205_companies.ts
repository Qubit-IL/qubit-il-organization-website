import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_companies_tags" AS ENUM('hardware', 'software', 'communication', 'cryptography', 'error-mitigation', 'sensing');
  CREATE TYPE "public"."enum_companies_kind" AS ENUM('business', 'academia');
  CREATE TYPE "public"."enum_companies_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__companies_v_version_tags" AS ENUM('hardware', 'software', 'communication', 'cryptography', 'error-mitigation', 'sensing');
  CREATE TYPE "public"."enum__companies_v_version_kind" AS ENUM('business', 'academia');
  CREATE TYPE "public"."enum__companies_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'companies.read:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'companies.create:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'companies.update:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'companies.delete:all' BEFORE 'media.create:all';
  CREATE TABLE "companies_tags" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_companies_tags",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "companies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer,
  	"website" varchar,
  	"description" varchar,
  	"kind" "enum_companies_kind" DEFAULT 'business',
  	"member" boolean DEFAULT false,
  	"partner" boolean DEFAULT false,
  	"order" numeric DEFAULT 0,
  	"legacy_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_companies_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_companies_v_version_tags" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__companies_v_version_tags",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_companies_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_logo_id" integer,
  	"version_website" varchar,
  	"version_description" varchar,
  	"version_kind" "enum__companies_v_version_kind" DEFAULT 'business',
  	"version_member" boolean DEFAULT false,
  	"version_partner" boolean DEFAULT false,
  	"version_order" numeric DEFAULT 0,
  	"version_legacy_id" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__companies_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "companies_id" integer;
  ALTER TABLE "companies_tags" ADD CONSTRAINT "companies_tags_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "companies" ADD CONSTRAINT "companies_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_companies_v_version_tags" ADD CONSTRAINT "_companies_v_version_tags_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_companies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_companies_v" ADD CONSTRAINT "_companies_v_parent_id_companies_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."companies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_companies_v" ADD CONSTRAINT "_companies_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "companies_tags_order_idx" ON "companies_tags" USING btree ("order");
  CREATE INDEX "companies_tags_parent_idx" ON "companies_tags" USING btree ("parent_id");
  CREATE INDEX "companies_logo_idx" ON "companies" USING btree ("logo_id");
  CREATE INDEX "companies_legacy_id_idx" ON "companies" USING btree ("legacy_id");
  CREATE INDEX "companies_updated_at_idx" ON "companies" USING btree ("updated_at");
  CREATE INDEX "companies_created_at_idx" ON "companies" USING btree ("created_at");
  CREATE INDEX "companies__status_idx" ON "companies" USING btree ("_status");
  CREATE INDEX "_companies_v_version_tags_order_idx" ON "_companies_v_version_tags" USING btree ("order");
  CREATE INDEX "_companies_v_version_tags_parent_idx" ON "_companies_v_version_tags" USING btree ("parent_id");
  CREATE INDEX "_companies_v_parent_idx" ON "_companies_v" USING btree ("parent_id");
  CREATE INDEX "_companies_v_version_version_logo_idx" ON "_companies_v" USING btree ("version_logo_id");
  CREATE INDEX "_companies_v_version_version_legacy_id_idx" ON "_companies_v" USING btree ("version_legacy_id");
  CREATE INDEX "_companies_v_version_version_updated_at_idx" ON "_companies_v" USING btree ("version_updated_at");
  CREATE INDEX "_companies_v_version_version_created_at_idx" ON "_companies_v" USING btree ("version_created_at");
  CREATE INDEX "_companies_v_version_version__status_idx" ON "_companies_v" USING btree ("version__status");
  CREATE INDEX "_companies_v_created_at_idx" ON "_companies_v" USING btree ("created_at");
  CREATE INDEX "_companies_v_updated_at_idx" ON "_companies_v" USING btree ("updated_at");
  CREATE INDEX "_companies_v_latest_idx" ON "_companies_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_companies_fk" FOREIGN KEY ("companies_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_companies_id_idx" ON "payload_locked_documents_rels" USING btree ("companies_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "companies_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "companies" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_companies_v_version_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_companies_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "companies_tags" CASCADE;
  DROP TABLE "companies" CASCADE;
  DROP TABLE "_companies_v_version_tags" CASCADE;
  DROP TABLE "_companies_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_companies_fk";
  
  ALTER TABLE "users_permissions" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_users_permissions";
  CREATE TYPE "public"."enum_users_permissions" AS ENUM('team-members.read:all', 'team-members.create:all', 'team-members.update:all', 'team-members.delete:all', 'events.read:all', 'events.create:all', 'events.update:all', 'events.delete:all', 'media.create:all', 'media.update:all', 'media.delete:all', 'media.uploadSvg:all', 'users.read:own', 'users.update:own', 'users.read:all', 'users.create:all', 'users.update:all', 'users.delete:all', 'users.manageAccess:all', 'audit-log.read:all');
  ALTER TABLE "users_permissions" ALTER COLUMN "value" SET DATA TYPE "public"."enum_users_permissions" USING "value"::"public"."enum_users_permissions";
  DROP INDEX "payload_locked_documents_rels_companies_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "companies_id";
  DROP TYPE "public"."enum_companies_tags";
  DROP TYPE "public"."enum_companies_kind";
  DROP TYPE "public"."enum_companies_status";
  DROP TYPE "public"."enum__companies_v_version_tags";
  DROP TYPE "public"."enum__companies_v_version_kind";
  DROP TYPE "public"."enum__companies_v_version_status";`)
}
