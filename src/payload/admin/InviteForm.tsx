"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ConfirmPasswordField, Form, FormSubmit, PasswordField, useAuth, useConfig } from "@payloadcms/ui";

/**
 * The invite screen's set-password form. The same request as Payload's own reset screen: it sets the
 * password, ends the link, and logs the person in, so they land on the dashboard (or, for a Role that
 * needs one, the authenticator-app setup).
 */
export function InviteForm({ token }: { token: string }) {
  const router = useRouter();
  const { fetchFullUser } = useAuth();
  const {
    config: {
      admin: { user: userSlug },
      routes: { admin: adminRoute, api: apiRoute },
    },
  } = useConfig();

  // Stable across renders: Payload's form starts over whenever these change, and would loop. The token
  // rides in the form's state; a <HiddenField> for it (as Payload's reset screen has) loops here too.
  const initialState = useMemo(
    () => ({
      password: { initialValue: "", valid: false, value: "" },
      "confirm-password": { initialValue: "", valid: false, value: "" },
      token: { initialValue: token, valid: true, value: token },
    }),
    [token],
  );
  const passwordField = useMemo(() => ({ name: "password", label: "Password", required: true }), []);
  const onSuccess = useCallback(async () => {
    const user = await fetchFullUser();
    router.push(user ? adminRoute : `${adminRoute}/login`);
  }, [fetchFullUser, router, adminRoute]);

  return (
    <Form
      action={`${apiRoute}/${userSlug}/reset-password`}
      method="POST"
      initialState={initialState}
      onSuccess={onSuccess}
    >
      <div className="inputWrap">
        <PasswordField
          field={passwordField}
          path="password"
          schemaPath={`${userSlug}.password`}
        />
        <ConfirmPasswordField />
      </div>
      <FormSubmit size="large">Set password and log in</FormSubmit>
    </Form>
  );
}
