import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { SKIP_REVALIDATE } from '../hooks/revalidate'
import { uploadLogo } from '../seed/companies'

/**
 * Data only: the directory listed QuantumPulse Technologies, an unrelated company, in place of the Israeli Quantum Pulse.
 * Corrects the name, logo and website, and marks it as a Member. Does nothing where that Company isn't found
 * (an empty database gets the right one from the seed).
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  // Runs outside Next.js, so there are no cached pages to refresh.
  req.context = { ...req.context, ...SKIP_REVALIDATE }
  const { docs } = await payload.find({
    collection: 'companies',
    where: { name: { equals: 'QuantumPulse Technologies' } },
    limit: 1,
    depth: 0,
    req,
  })
  if (!docs[0]) return
  // On Vercel, logos must go to the Blob store: the build machine's disk is thrown away.
  if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is missing: refusing to save logos onto the build machine's disk.")
  }

  const name = 'Quantum Pulse'
  const logo = await uploadLogo(payload, req, path.resolve(process.cwd(), 'public'), '/images/ecosystem/quantum-pulse.svg', name)
  await payload.update({
    collection: 'companies',
    id: docs[0].id,
    // The technology tag described the other company; Editors can add the right ones in /admin.
    data: { name, logo, website: 'https://quantumpulse.ventures/', member: true, tags: [] },
    req,
  })
}

/** Nothing to undo in the schema. An Editor can change the Company in /admin. */
export async function down({}: MigrateDownArgs): Promise<void> {}
