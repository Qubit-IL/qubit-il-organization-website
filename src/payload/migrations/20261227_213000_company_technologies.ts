import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import type { Company } from '../../payload-types'
import { SKIP_REVALIDATE } from '../hooks/revalidate'

/** Qlerate's is the one it had on the old site; the others come from what each company says it builds. */
const technologies: Record<string, NonNullable<Company['tags']>> = {
  Qlerate: ['software'],
  Qarakal: ['hardware', 'software'],
  'ROSH Electroptics': ['hardware'],
  QuantumXLabs: ['hardware', 'software', 'cryptography', 'sensing'],
  'Quantum Pulse': ['hardware'],
}

/**
 * Data only: gives a technology to the Companies that had none, so the ecosystem page's filter finds them. Leaves a
 * Company alone if someone has already chosen its technologies in /admin.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  // Runs outside Next.js, so there are no cached pages to refresh.
  req.context = { ...req.context, ...SKIP_REVALIDATE }
  for (const [name, tags] of Object.entries(technologies)) {
    const { docs } = await payload.find({ collection: 'companies', where: { name: { equals: name } }, limit: 1, depth: 0, req })
    if (!docs[0] || docs[0].tags?.length) continue
    await payload.update({ collection: 'companies', id: docs[0].id, data: { tags }, req })
  }
}

/** Nothing to undo in the schema. An Editor can change a Company in /admin. */
export async function down({}: MigrateDownArgs): Promise<void> {}
