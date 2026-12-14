import type { Payload } from "payload";
import type { User } from "@/payload-types";

export type Invite = { email: string; name: string | null };

/**
 * Whose invite a set-password link is, for the invite screen: the account whose link is still live, or
 * null when the link is made up, already used, run out, or belongs to a turned-off account. Matches what
 * Payload's own reset-password accepts (same token, unexpired), so the screen never offers a form that
 * would then fail.
 */
export async function findInvite(payload: Payload, token: string): Promise<Invite | null> {
  if (!token) return null;
  const user = await payload.db.findOne<User>({
    collection: "users",
    where: {
      resetPasswordToken: { equals: token },
      resetPasswordExpiration: { greater_than: new Date().toISOString() },
    },
  });
  if (!user || user.turnedOff) return null;
  return { email: user.email, name: user.name ?? null };
}
