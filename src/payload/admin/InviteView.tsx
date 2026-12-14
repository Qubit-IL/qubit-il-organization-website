import type { AdminViewServerProps } from "payload";
import { MinimalTemplate } from "@payloadcms/next/templates";
import { Button } from "@payloadcms/ui";
import { site } from "@/config/site";
import { findInvite } from "../accounts/invites";
import { INVITE_DAYS } from "../accounts/emails";
import { AdminLogo } from "./graphics";
import { InviteForm } from "./InviteForm";

/**
 * /admin/invite/<token>, where an invite email's link lands: a welcome, the email the person will log in
 * with, and a set-password form. The form posts to Payload's own reset-password, like "Forgot password?"
 * (which keeps Payload's /admin/reset screen), so a set password logs the person straight in.
 *
 * Public, like every custom /admin view: the token is the only key.
 */
export async function InviteView({ initPageResult, params }: AdminViewServerProps) {
  const { req } = initPageResult;
  const adminRoute = req.payload.config.routes.admin;
  const segments = (params?.segments as string[] | undefined) ?? [];
  const token = segments[1] ?? "";

  if (req.user) {
    return (
      <Screen title="You're already logged in">
        <p>
          This invite is for someone setting up a new account. If it&apos;s yours, log out first and open the
          link again.
        </p>
        <Button el="link" to={adminRoute} buttonStyle="secondary" size="large">
          Back to the dashboard
        </Button>
      </Screen>
    );
  }

  const invite = await findInvite(req.payload, token);
  if (!invite) {
    return (
      <Screen title="This invite link no longer works">
        <p>
          Invite links work for {INVITE_DAYS} days and only once. Ask the Admin to send the invite again, or, if
          you already set your password, log in.
        </p>
        <Button el="link" to={`${adminRoute}/login`} buttonStyle="secondary" size="large">
          Go to the login page
        </Button>
      </Screen>
    );
  }

  return (
    <Screen title={`Welcome${invite.name ? `, ${invite.name}` : ""}`}>
      <p>
        You have an account on the {site.name} website. You&apos;ll log in as <strong>{invite.email}</strong>.
        Choose a password to start.
      </p>
      <InviteForm token={token} />
    </Screen>
  );
}

function Screen({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <MinimalTemplate className="invite">
      <div className="invite__logo">
        <AdminLogo />
      </div>
      <h1>{title}</h1>
      {children}
    </MinimalTemplate>
  );
}
