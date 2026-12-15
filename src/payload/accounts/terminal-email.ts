import type { PayloadEmailAdapter } from "payload";
import { toText } from "@/lib/email-layout";
import { MAIL_FROM_ADDRESS, MAIL_FROM_NAME } from "./emails";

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
    const body = message.text ? String(message.text) : typeof message.html === "string" ? toText(message.html) : "";
    payload.logger.info(`\n──── Email (not sent: no RESEND_API_KEY) ────\nTo: ${[message.to].flat().join(", ")}\nSubject: ${message.subject}\n\n${body}\n────────────────────────────────────────────`);
  },
});
