import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { jobs } from '../../content/jobs'
import { SKIP_REVALIDATE } from '../hooks/revalidate'
import { jobData } from '../seed/jobs'

/**
 * Data only: adds Qarakal's two Jobs that are newer than the copied board. Skips one that's already there, and does
 * nothing where Qarakal isn't found (an empty database gets both from the seed).
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  // Runs outside Next.js, so there are no cached pages to refresh.
  req.context = { ...req.context, ...SKIP_REVALIDATE }
  for (const job of jobs) {
    if (!['qarakal-quantum-device-engineer', 'qarakal-quantum-noise-researcher'].includes(job.legacyId)) continue
    const { docs } = await payload.find({ collection: 'companies', where: { name: { equals: job.company } }, limit: 1, depth: 0, req })
    if (!docs[0]) return
    const { totalDocs } = await payload.count({
      collection: 'jobs',
      where: { and: [{ title: { equals: job.title } }, { company: { equals: docs[0].id } }] },
      req,
    })
    if (totalDocs === 0) await payload.create({ collection: 'jobs', data: jobData(job, docs[0].id), req })
  }
}

/** Nothing to undo in the schema. An Editor can delete the Jobs in /admin. */
export async function down({}: MigrateDownArgs): Promise<void> {}
