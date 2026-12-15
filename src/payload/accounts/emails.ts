import { randomBytes } from "crypto";
import type { PayloadEmailAdapter, PayloadRequest } from "payload";
import { site } from "@/config/site";
import { button, emailLayout, esc, heading, link, paragraph, toText } from "@/lib/email-layout";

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

type Account = { email: string; name?: string | null };
const hello = (user: Account) => paragraph(`Hello${user.name ? ` ${esc(user.name)}` : ""},`);
const why = (what: string) => `You're getting this email because ${what} on ${esc(new URL(site.url).hostname)}.`;

/** The "Forgot password?" email, sent by Payload with the token it made. */
export const resetEmail = {
  subject: () => "Reset your Qubit-IL password",
  html: (args?: { token?: string; user?: Account }) =>
    emailLayout({
      preview: "Choose a new password for your Qubit-IL account. The link works for an hour.",
      content: [
        heading("Reset your password"),
        hello(args?.user ?? { email: "" }),
        paragraph("Someone asked to reset the password of your account on the Qubit-IL website. To choose a new one, open this link within an hour:"),
        button("Choose a new password", setPasswordURL(args?.token ?? "")),
        paragraph("If it wasn't you, ignore this email: your password stays as it is."),
      ],
      footer: why("someone asked to reset your password"),
    }),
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
    html: emailLayout({
      preview: `Choose your password to start. The link works for ${INVITE_DAYS} days.`,
      content: [
        heading("Welcome to the Qubit-IL website"),
        hello(user),
        paragraph("You now have an account on the Qubit-IL website. To start, choose your password:"),
        button("Set your password", inviteURL(token)),
        paragraph(`The link works for ${INVITE_DAYS} days. If it runs out, ask the Admin to send the invite again.`),
        paragraph(`You'll log in at ${link(`${serverURL()}/admin`)} with this email address.`),
      ],
      footer: why("the Admin made you an account"),
    }),
  });
}

/**
 * Gives every email a plain-text part next to its HTML, made from the HTML when the sender left it out
 * (Payload's "Forgot password?" email sends HTML only). Some inboxes show it, and spam filters like it.
 */
export const withPlainText =
  (adapter: PayloadEmailAdapter): PayloadEmailAdapter =>
  (args) => {
    const inner = adapter(args);
    return {
      ...inner,
      sendEmail: (message) =>
        inner.sendEmail(
          typeof message.html === "string" && !message.text ? { ...message, text: toText(message.html) } : message,
        ),
    };
  };
