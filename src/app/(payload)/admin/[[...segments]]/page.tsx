/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
// Edited by us: `instant = false` (see the comment in ../../layout.tsx), `await connection()` and <FreshOnNavigate> in Page.
// Re-apply them if Payload ever regenerates this file.
import type { Metadata } from 'next'
import { connection } from 'next/server'

import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'
import { FreshOnNavigate } from '@/payload/admin/FreshOnNavigate'

type Args = {
  params: Promise<{
    segments: string[]
  }>
  searchParams: Promise<{
    [key: string]: string | string[]
  }>
}

export const instant = false

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams })

// Wait for the request before Payload's login check, which reads the clock (login expiry, the
// authenticator-code cookie). Read during a prerender, the clock makes Next log "unstable value
// `Date.now()` while prerendering" on every /admin load (issue #42).
const Page = async ({ params, searchParams }: Args) => {
  await connection()
  return <FreshOnNavigate>{await RootPage({ config, params, searchParams, importMap })}</FreshOnNavigate>
}

export default Page
