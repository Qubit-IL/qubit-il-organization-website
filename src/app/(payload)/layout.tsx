/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
import config from '@payload-config'
import '@payloadcms/next/css'
import type { ServerFunctionClient } from 'payload'
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'
import { connection } from 'next/server'
import React from 'react'

import { importMap } from './admin/importMap.js'
import './custom.scss'

// Added by us (not Payload): /admin is per-person and dynamic, so it opts out of Cache Components'
// instant-navigation checks. Keep it, and the edits in admin/[[...segments]]/page.tsx, if Payload regenerates this file.
export const instant = false

type Args = {
  children: React.ReactNode
}

const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({
    ...args,
    config,
    importMap,
  })
}

// Edited by us: wait for the request before Payload's login check, which reads the clock (login expiry,
// the authenticator-code cookie). Read during a prerender, the clock makes Next log "unstable value
// `Date.now()` while prerendering" on every /admin load (issue #42). Re-apply if Payload regenerates this.
const Layout = async ({ children }: Args) => {
  await connection()
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  )
}

export default Layout
