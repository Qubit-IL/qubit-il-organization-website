/** Emails the app handed to Resend during the tests. Resend's API is never reached. */
export type SentEmail = { from: string; to: string | string[]; subject: string; html?: string; text?: string };

export const sentEmails: SentEmail[] = [];

/** The last email sent to this address. */
export function lastEmailTo(address: string): SentEmail | undefined {
  return sentEmails.filter((m) => [m.to].flat().includes(address)).at(-1);
}

/** The invite or reset link in an email, and the token at its end. */
export function linkIn(email: SentEmail | undefined): { url: string; token: string } {
  const url = email?.html?.match(/href="([^"]+\/(?:invite|reset)\/[^"]+)"/)?.[1];
  if (!url) throw new Error(`No set-password link in: ${email?.html}`);
  return { url, token: url.split("/").at(-1)! };
}

const realFetch = globalThis.fetch;

/** Answers Resend's send-email endpoint in place of Resend; everything else goes through. */
export const fakeResendFetch: typeof fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith("https://api.resend.com/emails")) {
    sentEmails.push(JSON.parse(String(init?.body)));
    return Response.json({ id: `test-${sentEmails.length}` });
  }
  return realFetch(input, init);
};
