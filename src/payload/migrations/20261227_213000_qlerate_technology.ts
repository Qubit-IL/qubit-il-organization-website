import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { SKIP_REVALIDATE } from '../hooks/revalidate'

/**
 * Data only: gives Qlerate the technology it had on the old site (Software), which was left out when it was added here,
 * so the ecosystem page's filter finds it. Leaves it alone if someone has already chosen its technologies in /admin.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  // Runs outside Next.js, so there are no cached pages to refresh.
  req.context = { ...req.context, ...SKIP_REVALIDATE }
  const { docs } = await payload.find({ collection: 'companies', where: { name: { equals: 'Qlerate' } }, limit: 1, depth: 0, req })
  if (!docs[0] || docs[0].tags?.length) return
  await payload.update({ collection: 'companies', id: docs[0].id, data: { tags: ['software'] }, req })
}

/** Nothing to undo in the schema. An Editor can change the Company in /admin. */
export async function down({}: MigrateDownArgs): Promise<void> {}
