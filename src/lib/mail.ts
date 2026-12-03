import "server-only";
import { Resend } from "resend";
import { site } from "@/config/site";
import { tokens } from "@/design/tokens";

/**
 * Contact-form email delivery through Resend.
 *
 * Env vars:
 * - RESEND_API_KEY — required in production. Without it, development prints messages to the console.
 * - MAIL_FROM      — sender, on a domain verified in Resend. Default: "Qubit-IL <noreply@qubit-il.com>".
 * - CONTACT_INBOX  — where messages go. Default: site.contactEmail.
 */

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const mailFrom = process.env.MAIL_FROM ?? `${site.name} <noreply@${new URL(site.url).hostname}>`;
const contactInbox = process.env.CONTACT_INBOX ?? site.contactEmail;

export type ContactMessage = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

/** Delivers a contact-form message to the organization's inbox. Replying answers the visitor directly. */
export async function deliverContactMessage(msg: ContactMessage): Promise<{ ok: boolean }> {
  const subject = `[Website] ${msg.topic} — ${msg.name}`;
  const text = `From: ${msg.name} <${msg.email}>\nTopic: ${msg.topic}\n\n${msg.message}\n\n— Sent from the contact form on ${site.url}/contact. Reply to this email to answer ${msg.name}.`;

  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[contact] (dev, not emailed) To: ${contactInbox}\nSubject: ${subject}\n\n${text}\n`);
      return { ok: true };
    }
    console.error("[contact] RESEND_API_KEY is not set; message was not sent.");
    return { ok: false };
  }

  const { error } = await resend.emails.send({
    from: mailFrom,
    to: contactInbox,
    replyTo: msg.email,
    subject,
    text,
    html: contactHtml(msg),
  });
  if (error) {
    console.error("[contact] Resend error:", error.name, error.message);
    return { ok: false };
  }
  return { ok: true };
}

/**
 * The email body, in the site's light theme. Email clients can't read CSS variables or web fonts reliably,
 * so colors come from the generated tokens and Inter falls back to the system sans.
 * The logo is the PNG wordmark (Gmail doesn't show SVG), served from the live site.
 */
function contactHtml(msg: ContactMessage) {
  const t = tokens.themes.light;
  const font = tokens.font.sans.map((f) => (f.includes(" ") ? `'${f}'` : f)).join(",");
  const r = tokens.radius.card;
  const label = `margin:0 0 4px;font-size:13px;font-weight:600;color:${t.subtle}`;
  const reply = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(`Re: ${msg.topic}`)}`;

  return `<!doctype html><html><body style="margin:0;padding:0;background:${t.surface}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${t.surface};font-family:${font};color:${t.ink}">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 0 20px"><img src="${site.url}/brand/qubit-il-wordmark-dark.png" width="150" height="50" alt="${esc(site.name)}" style="display:block;border:0"></td></tr>
<tr><td style="background:${t.canvas};border:1px solid ${t.line};border-radius:${r};padding:32px">
<p style="margin:0 0 4px;font-size:13px;font-weight:600;color:${t.accent}">New message · ${esc(msg.topic)}</p>
<p style="margin:0 0 24px;font-size:20px;font-weight:600;line-height:1.3">${esc(msg.name)}</p>
<p style="${label}">Email</p>
<p style="margin:0 0 20px;font-size:15px"><a href="mailto:${esc(msg.email)}" style="color:${t.accent}">${esc(msg.email)}</a></p>
<p style="${label}">Message</p>
<p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:${t.muted};white-space:pre-wrap">${esc(msg.message)}</p>
<a href="${esc(reply)}" style="display:inline-block;background:${t.accent};color:${t["accent-ink"]};text-decoration:none;font-size:14px;font-weight:600;padding:10px 20px;border-radius:${r}">Reply to ${esc(msg.name)}</a>
</td></tr>
<tr><td style="padding:20px 4px 0;font-size:12px;line-height:1.5;color:${t.subtle}">Sent from the contact form on ${esc(new URL(site.url).hostname)}. Replying to this email answers ${esc(msg.name)} directly.</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
