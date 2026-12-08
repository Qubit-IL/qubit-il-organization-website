/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
// Edited by us: `instant = false` and the Connection marker (see the comment in ../../layout.tsx).
// Re-apply them if Payload ever regenerates this file.
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'

import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'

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

/** Renders nothing. Tells Next the admin is meant to run at request time, metadata included. */
const Connection = async () => {
  await connection()
  return null
}

const Page = ({ params, searchParams }: Args) => {
  return (
    <>
      <Suspense>
        <Connection />
      </Suspense>
      {RootPage({ config, params, searchParams, importMap })}
    </>
  )
}

export default Page
