import path from 'path'
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { SKIP_REVALIDATE } from '../hooks/revalidate'
import { addCompanies } from '../seed/companies'

/**
 * Data only: adds four Members and the first LEAP cohort, and marks QuantumXLabs as a Member, where the Companies
 * were already seeded (the build's seed skips a collection that isn't empty). An empty database gets everyone from the seed.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  const { rows } = await db.execute(sql`SELECT count(*)::int AS count FROM "companies"`)
  if (!rows[0].count) return
  // On Vercel, logos must go to the Blob store: the build machine's disk is thrown away.
  if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is missing: refusing to save logos onto the build machine's disk.")
  }

  // Runs outside Next.js, so there are no cached pages to refresh.
  req.context = { ...req.context, ...SKIP_REVALIDATE }
  await addCompanies(payload, req, {
    publicDir: path.resolve(process.cwd(), 'public'),
    names: ['IonQ', 'Qlerate', 'Q.security', 'Qryptonite', 'Qubicalz', 'Queen', 'QSphera', 'PhotoniQx', 'TrafixCT'],
  })
  await payload.update({
    collection: 'companies',
    where: { name: { equals: 'QuantumXLabs' } },
    data: { member: true },
    req,
  })
}

/** Nothing to undo in the schema. The added Companies stay; an Editor can unpublish them in /admin. */
export async function down({}: MigrateDownArgs): Promise<void> {}
