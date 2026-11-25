import "server-only";

export type ContactMessage = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

/**
 * Delivers a contact-form message to the organization.
 *
 * Email delivery is not connected yet. Wire a provider here when deploying (for example
 * an email service from the Vercel Marketplace) and read its credentials from env vars.
 *
 * - In development, messages are printed to the server console so the form is fully testable.
 * - In production, an unconfigured site reports failure instead of silently dropping messages.
 */
export async function deliverContactMessage(msg: ContactMessage): Promise<{ ok: boolean }> {
  if (process.env.NODE_ENV !== "production") {
    console.info("[contact] New message (dev mode, not emailed):", msg);
    return { ok: true };
  }
  console.error("[contact] Email delivery is not configured; message was not sent.");
  return { ok: false };
}
