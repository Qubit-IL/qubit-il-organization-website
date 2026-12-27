import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_jobs_tags" AS ENUM('hardware', 'software', 'communication', 'cryptography', 'error-mitigation', 'sensing');
  CREATE TYPE "public"."enum_jobs_state" AS ENUM('open', 'closed', 'taken-down');
  CREATE TYPE "public"."enum_jobs_type" AS ENUM('full-time', 'part-time', 'internship');
  CREATE TYPE "public"."enum__jobs_v_version_tags" AS ENUM('hardware', 'software', 'communication', 'cryptography', 'error-mitigation', 'sensing');
  CREATE TYPE "public"."enum__jobs_v_version_state" AS ENUM('open', 'closed', 'taken-down');
  CREATE TYPE "public"."enum__jobs_v_version_type" AS ENUM('full-time', 'part-time', 'internship');
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.read:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.create:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.update:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.takeDown:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_users_permissions" ADD VALUE 'jobs.delete:all' BEFORE 'media.create:all';
  ALTER TYPE "public"."enum_audit_log_action" ADD VALUE 'takenDown' BEFORE 'deleted';
  ALTER TYPE "public"."enum_audit_log_action" ADD VALUE 'restored' BEFORE 'deleted';
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'closeJobs' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'closeJobs' BEFORE 'schedulePublish';
  CREATE TABLE "jobs_tags" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_jobs_tags",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"company_id" integer NOT NULL,
  	"description" jsonb NOT NULL,
  	"requirements" jsonb,
  	"apply_link" varchar,
  	"apply_email" varchar,
  	"state" "enum_jobs_state" DEFAULT 'open' NOT NULL,
  	"location" varchar,
  	"type" "enum_jobs_type" DEFAULT 'full-time' NOT NULL,
  	"closing_date" timestamp(3) with time zone,
  	"posted_at" timestamp(3) with time zone,
  	"legacy_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_jobs_v_version_tags" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__jobs_v_version_tags",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_jobs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_company_id" integer NOT NULL,
  	"version_description" jsonb NOT NULL,
  	"version_requirements" jsonb,
  	"version_apply_link" varchar,
  	"version_apply_email" varchar,
  	"version_state" "enum__jobs_v_version_state" DEFAULT 'open' NOT NULL,
  	"version_location" varchar,
  	"version_type" "enum__jobs_v_version_type" DEFAULT 'full-time' NOT NULL,
  	"version_closing_date" timestamp(3) with time zone,
  	"version_posted_at" timestamp(3) with time zone,
  	"version_legacy_id" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_jobs_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_jobs" ADD COLUMN "meta" jsonb;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jobs_id" integer;
  ALTER TABLE "jobs_tags" ADD CONSTRAINT "jobs_tags_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "jobs" ADD CONSTRAINT "jobs_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_jobs_v_version_tags" ADD CONSTRAINT "_jobs_v_version_tags_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_jobs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_jobs_v" ADD CONSTRAINT "_jobs_v_parent_id_jobs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jobs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_jobs_v" ADD CONSTRAINT "_jobs_v_version_company_id_companies_id_fk" FOREIGN KEY ("version_company_id") REFERENCES "public"."companies"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "jobs_tags_order_idx" ON "jobs_tags" USING btree ("order");
  CREATE INDEX "jobs_tags_parent_idx" ON "jobs_tags" USING btree ("parent_id");
  CREATE INDEX "jobs_company_idx" ON "jobs" USING btree ("company_id");
  CREATE INDEX "jobs_state_idx" ON "jobs" USING btree ("state");
  CREATE INDEX "jobs_legacy_id_idx" ON "jobs" USING btree ("legacy_id");
  CREATE INDEX "jobs_updated_at_idx" ON "jobs" USING btree ("updated_at");
  CREATE INDEX "jobs_created_at_idx" ON "jobs" USING btree ("created_at");
  CREATE INDEX "_jobs_v_version_tags_order_idx" ON "_jobs_v_version_tags" USING btree ("order");
  CREATE INDEX "_jobs_v_version_tags_parent_idx" ON "_jobs_v_version_tags" USING btree ("parent_id");
  CREATE INDEX "_jobs_v_parent_idx" ON "_jobs_v" USING btree ("parent_id");
  CREATE INDEX "_jobs_v_version_version_company_idx" ON "_jobs_v" USING btree ("version_company_id");
  CREATE INDEX "_jobs_v_version_version_state_idx" ON "_jobs_v" USING btree ("version_state");
  CREATE INDEX "_jobs_v_version_version_legacy_id_idx" ON "_jobs_v" USING btree ("version_legacy_id");
  CREATE INDEX "_jobs_v_version_version_updated_at_idx" ON "_jobs_v" USING btree ("version_updated_at");
  CREATE INDEX "_jobs_v_version_version_created_at_idx" ON "_jobs_v" USING btree ("version_created_at");
  CREATE INDEX "_jobs_v_created_at_idx" ON "_jobs_v" USING btree ("created_at");
  CREATE INDEX "_jobs_v_updated_at_idx" ON "_jobs_v" USING btree ("updated_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_jobs_id_idx" ON "payload_locked_documents_rels" USING btree ("jobs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "jobs_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "jobs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_jobs_v_version_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_jobs_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_jobs_stats" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "jobs_tags" CASCADE;
  DROP TABLE "jobs" CASCADE;
  DROP TABLE "_jobs_v_version_tags" CASCADE;
  DROP TABLE "_jobs_v" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_jobs_fk";
  
  ALTER TABLE "users_permissions" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_users_permissions";
  CREATE TYPE "public"."enum_users_permissions" AS ENUM('team-members.read:all', 'team-members.create:all', 'team-members.update:all', 'team-members.delete:all', 'events.read:all', 'events.create:all', 'events.update:all', 'events.delete:all', 'companies.read:all', 'companies.create:all', 'companies.update:all', 'companies.delete:all', 'media.create:all', 'media.update:all', 'media.delete:all', 'media.uploadSvg:all', 'users.read:own', 'users.update:own', 'users.read:all', 'users.create:all', 'users.update:all', 'users.delete:all', 'users.manageAccess:all', 'audit-log.read:all');
  ALTER TABLE "users_permissions" ALTER COLUMN "value" SET DATA TYPE "public"."enum_users_permissions" USING "value"::"public"."enum_users_permissions";
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE text;
  DROP TYPE "public"."enum_audit_log_action";
  CREATE TYPE "public"."enum_audit_log_action" AS ENUM('published', 'unpublished', 'deleted', 'accessChanged');
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE "public"."enum_audit_log_action" USING "action"::"public"."enum_audit_log_action";
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'heartbeat', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'heartbeat', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "payload_locked_documents_rels_jobs_id_idx";
  ALTER TABLE "payload_jobs" DROP COLUMN "meta";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "jobs_id";
  DROP TYPE "public"."enum_jobs_tags";
  DROP TYPE "public"."enum_jobs_state";
  DROP TYPE "public"."enum_jobs_type";
  DROP TYPE "public"."enum__jobs_v_version_tags";
  DROP TYPE "public"."enum__jobs_v_version_state";
  DROP TYPE "public"."enum__jobs_v_version_type";`)
}
