import { AccountInvite as AccountInvite_f82f07a74dd4b933ac41a7a898ff5256 } from '../../../payload/admin/AccountInvite'
import { TOTPField as TOTPField_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { AdminIcon as AdminIcon_5a7677049bffc15cb0bb8cd55f4b061a } from '../../../payload/admin/graphics'
import { AdminLogo as AdminLogo_5a7677049bffc15cb0bb8cd55f4b061a } from '../../../payload/admin/graphics'
import { AdminTheme as AdminTheme_a56f2a38d96da9443f618ad703a1f64e } from '../../../payload/admin/AdminTheme'
import { MfaSetupGate as MfaSetupGate_dbb072ff35c22052c6a3bcdbb03bf6d8 } from '../../../payload/admin/MfaSetupGate'
import { VercelBlobClientUploadHandler as VercelBlobClientUploadHandler_16c82c5e25f430251a3e3ba57219ff4e } from '@payloadcms/storage-vercel-blob/client'
import { TOTPProvider as TOTPProvider_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { TOTPSetup as TOTPSetup_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { TOTPVerify as TOTPVerify_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { InviteView as InviteView_45d558b8a46c384ea752f7e5968cbd35 } from '../../../payload/admin/InviteView'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'

/** @type import('payload').ImportMap */
export const importMap = {
  "/payload/admin/AccountInvite#AccountInvite": AccountInvite_f82f07a74dd4b933ac41a7a898ff5256,
  "payload-totp/rsc#TOTPField": TOTPField_4eaf6cb33cfb75be01716613e3c9a512,
  "/payload/admin/graphics#AdminIcon": AdminIcon_5a7677049bffc15cb0bb8cd55f4b061a,
  "/payload/admin/graphics#AdminLogo": AdminLogo_5a7677049bffc15cb0bb8cd55f4b061a,
  "/payload/admin/AdminTheme#AdminTheme": AdminTheme_a56f2a38d96da9443f618ad703a1f64e,
  "/payload/admin/MfaSetupGate#MfaSetupGate": MfaSetupGate_dbb072ff35c22052c6a3bcdbb03bf6d8,
  "@payloadcms/storage-vercel-blob/client#VercelBlobClientUploadHandler": VercelBlobClientUploadHandler_16c82c5e25f430251a3e3ba57219ff4e,
  "payload-totp/rsc#TOTPProvider": TOTPProvider_4eaf6cb33cfb75be01716613e3c9a512,
  "payload-totp/rsc#TOTPSetup": TOTPSetup_4eaf6cb33cfb75be01716613e3c9a512,
  "payload-totp/rsc#TOTPVerify": TOTPVerify_4eaf6cb33cfb75be01716613e3c9a512,
  "/payload/admin/InviteView#InviteView": InviteView_45d558b8a46c384ea752f7e5968cbd35,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1
}
