import { randomBytes } from "crypto";
import type { PayloadRequest } from "payload";
import { site } from "@/config/site";

/** How long an invite's set-password link works. A "Forgot password?" link keeps Payload's one hour. */
export const INVITE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export const MAIL_FROM_ADDRESS = site.mailFromAddress;
export const MAIL_FROM_NAME = site.name;

/**
 * Where links in emails point: this deployment's own address, never one taken from the request (a forged
 * Host header would send someone's reset link to another site). Production uses its main domain; a
 * preview its branch address; local work localhost. `NEXT_PUBLIC_SERVER_URL` overrides all three.
 */
export function serverURL(): string {
  if (process.env.NEXT_PUBLIC_SERVER_URL) return process.env.NEXT_PUBLIC_SERVER_URL.replace(/\/$/, "");
  const host =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : (process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL);
  return host ? `https://${host}` : "http://localhost:3000";
}

/** Payload's own set-password screen, for a "Forgot password?" link. */
export const setPasswordURL = (token: string) => `${serverURL()}/admin/reset/${token}`;

/** Our invite screen (`admin/InviteView.tsx`): a welcome, the person's email, and the same set-password form. */
export const inviteURL = (token: string) => `${serverURL()}/admin/invite/${token}`;

/** A password nobody knows, for an account whose person sets their own through the invite. */
export const unusablePassword = () => randomBytes(32).toString("base64url");

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const page = (paragraphs: string[]) =>
  `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5">${paragraphs.map((p) => `<p>${p}</p>`).join("")}</div>`;

const link = (url: string) => `<a href="${url}">${url}</a>`;

type Account = { email: string; name?: string | null };
const hello = (user: Account) => `Hello${user.name ? ` ${escape(user.name)}` : ""},`;

/** The "Forgot password?" email, sent by Payload with the token it made. */
export const resetEmail = {
  subject: () => "Reset your Qubit-IL password",
  html: (args?: { token?: string; user?: Account }) =>
    page([
      hello(args?.user ?? { email: "" }),
      `Someone asked to reset the password of your account on the Qubit-IL website. To choose a new one, open this link within an hour:`,
      link(setPasswordURL(args?.token ?? "")),
      `If it wasn't you, ignore this email: your password stays as it is.`,
    ]),
};

/**
 * Sends a person their invite: a link to set their own password, working for 7 days. Sending it again
 * makes a new link and ends the old one. Built on Payload's forgot-password token, without its email.
 */
export async function sendInvite(req: PayloadRequest, user: Account): Promise<void> {
  const token = await req.payload.forgotPassword({
    collection: "users",
    data: { email: user.email },
    disableEmail: true,
    expiration: INVITE_DAYS * DAY_MS,
    req,
  });
  if (!token) throw new Error(`No account for ${user.email}`);
  await req.payload.sendEmail({
    to: user.email,
    subject: "Your invite to the Qubit-IL website",
    html: page([
      hello(user),
      `You now have an account on the Qubit-IL website. To start, choose your password here:`,
      link(inviteURL(token)),
      `The link works for ${INVITE_DAYS} days. If it runs out, ask the Admin to send the invite again.`,
      `You'll log in at ${link(`${serverURL()}/admin`)} with this email address.`,
    ]),
  });
}
