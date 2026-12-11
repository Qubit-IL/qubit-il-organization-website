import type { PayloadEmailAdapter } from "payload";
import { MAIL_FROM_ADDRESS, MAIL_FROM_NAME } from "./emails";

/** An email's HTML as readable text, each link written out in full. */
function asText(html: string): string {
  return html
    .replace(/<a [^>]*href="([^"]+)"[^>]*>[^<]*<\/a>/g, "$1")
    .replace(/<\/p>/g, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .trim();
}

/**
 * Local work only, when there's no Resend key: prints each email in full (links included) in the terminal
 * running `npm run dev`, so invites and resets can be tried by hand. Payload's own fallback prints only the
 * address and subject. Never used on Vercel, where links would land in the logs.
 */
export const terminalEmailAdapter: PayloadEmailAdapter = ({ payload }) => ({
  name: "terminal",
  defaultFromAddress: MAIL_FROM_ADDRESS,
  defaultFromName: MAIL_FROM_NAME,
  sendEmail: async (message) => {
    const body = typeof message.html === "string" ? asText(message.html) : String(message.text ?? "");
    payload.logger.info(`\n──── Email (not sent: no RESEND_API_KEY) ────\nTo: ${[message.to].flat().join(", ")}\nSubject: ${message.subject}\n\n${body}\n────────────────────────────────────────────`);
  },
});
