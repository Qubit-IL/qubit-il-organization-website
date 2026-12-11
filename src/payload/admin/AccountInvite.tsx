"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, toast, useAuth, useConfig, useDocumentInfo, useField } from "@payloadcms/ui";
import { can, type Person } from "../access/can";

/**
 * On the account screen, above the fields:
 * - creating an account: the password boxes are hidden and filled with a throwaway value (Payload's form
 *   insists on one). The server swaps it for a password nobody knows and emails the person an invite.
 * - someone else's account, for the Admin: "Send invite again", a fresh 7-day set-password link.
 */
export function AccountInvite() {
  const { id } = useDocumentInfo();
  const { user } = useAuth();
  const {
    config: { routes, serverURL },
  } = useConfig();
  const [sending, setSending] = useState(false);

  // No one logged in: the create-first-user screen, where the person types their own password.
  if (!user) return null;

  if (!id) {
    return (
      <>
        <FillThrowawayPassword />
        <style>{`.auth-fields__changing-password { display: none; }`}</style>
        <p>When you save, we email this person an invite to set their own password. The link works for 7 days.</p>
      </>
    );
  }

  if (String(user.id) === String(id) || can(user as unknown as Person, "users.create") !== true) return null;

  async function resend() {
    setSending(true);
    try {
      const res = await fetch(`${serverURL}${routes.api}/users/${id}/invite`, { method: "POST", credentials: "include" });
      const { message } = (await res.json()) as { message?: string };
      if (res.ok) toast.success(message ?? "Invite sent.");
      else toast.error(message ?? "The invite wasn't sent.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Button buttonStyle="secondary" size="small" disabled={sending} onClick={resend}>
      {sending ? "Sending…" : "Send invite again"}
    </Button>
  );
}

/**
 * Keeps the hidden password boxes filled on the create screen. Payload's form can swap in fresh state
 * after it loads, emptying a value set once, so this refills them whenever they're empty.
 */
function FillThrowawayPassword() {
  const throwaway = useMemo(() => crypto.randomUUID() + crypto.randomUUID(), []);
  const password = useField<string>({ path: "password" });
  const confirm = useField<string>({ path: "confirm-password" });
  useEffect(() => {
    if (password.value !== throwaway) password.setValue(throwaway, true);
    if (confirm.value !== throwaway) confirm.setValue(throwaway, true);
  }, [password, confirm, throwaway]);
  return null;
}
