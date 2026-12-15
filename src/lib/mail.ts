import "server-only";
import { Resend } from "resend";
import { site } from "@/config/site";
import { button, emailLayout, esc, eyebrow, heading, label, link, value } from "@/lib/email-layout";

/**
 * Contact-form email delivery through Resend.
 *
 * Env vars:
 * - RESEND_API_KEY — required in production. Without it, development prints messages to the console.
 * - MAIL_FROM      — sender, on a domain verified in Resend. Default: "Qubit-IL <site.mailFromAddress>".
 * - CONTACT_INBOX  — where messages go. Default: site.contactEmail.
 */

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const mailFrom = process.env.MAIL_FROM ?? `${site.name} <${site.mailFromAddress}>`;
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

/** The email body, on the layout every email shares. */
function contactHtml(msg: ContactMessage) {
  const reply = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(`Re: ${msg.topic}`)}`;
  return emailLayout({
    content: [
      eyebrow(`New message · ${esc(msg.topic)}`),
      heading(esc(msg.name)),
      label("Email"),
      value(link(`mailto:${encodeURIComponent(msg.email)}`, msg.email)),
      label("Message"),
      value(esc(msg.message), { preWrap: true }),
      button(`Reply to ${msg.name}`, reply),
    ],
    footer: `Sent from the contact form on ${esc(new URL(site.url).hostname)}. Replying to this email answers ${esc(msg.name)} directly.`,
  });
}
