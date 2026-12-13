/**
 * A temporary way to close /admin to everyone but a few people, while the admin panel isn't open yet.
 *
 * `ADMIN_ALLOWED_EMAILS` holds a comma-separated list of emails. When it's set, any account whose email isn't on
 * it is treated as turned off: it can't log in, and an existing login can do nothing. When it's unset or empty,
 * /admin is open to every account as usual. Change the list in Vercel's environment variables and redeploy;
 * no code changes.
 */
export function adminOpenTo(email: string | null | undefined): boolean {
  const list = (process.env.ADMIN_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (list.length === 0) return true;
  return Boolean(email) && list.includes(email!.trim().toLowerCase());
}
