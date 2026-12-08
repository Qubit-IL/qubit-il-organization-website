"use client";

import { useActionState } from "react";
import { sendContact, type ContactState } from "./actions";
import { buttonStyles, cx, type } from "@/components/ui/primitives";
import { cardRoles } from "@/components/ui/blocks";
import { Field, FormAlert, fieldStyles } from "@/components/ui/Form";

const TOPICS = ["General", "Join the community", "Membership & partnerships", "Leap launchpad", "Quantum Fellows", "Workshops & school lectures", "Ecosystem directory", "Press"];
const initial: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);

  if (state.status === "success") {
    return (
      <div role="status" className={cx("border border-accent/40 bg-surface", cardRoles.panel.radius, cardRoles.panel.pad)}>
        <p className={type.h3}>Message sent</p>
        <p className={cx("mt-2", type.body)}>{state.message}</p>
      </div>
    );
  }

  const err = state.errors ?? {};
  const v = state.values;

  return (
    <form action={action} noValidate className="space-y-5">
      {state.status === "error" && state.message && (
        <FormAlert>{state.message}</FormAlert>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" error={err.name} errorId="name-error">
          <input
            name="name"
            autoComplete="name"
            defaultValue={v?.name}
            aria-invalid={!!err.name}
            aria-describedby={err.name ? "name-error" : undefined}
            className={fieldStyles(!!err.name)}
          />
        </Field>
        <Field label="Email" error={err.email} errorId="email-error">
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={v?.email}
            aria-invalid={!!err.email}
            aria-describedby={err.email ? "email-error" : undefined}
            className={fieldStyles(!!err.email)}
          />
        </Field>
      </div>

      <Field label="Topic">
        <select
          name="topic"
          defaultValue={v?.topic ?? "General"}
          aria-invalid={!!err.topic}
          className={fieldStyles(!!err.topic)}
        >
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>

      <Field label="Message" error={err.message} errorId="message-error">
        <textarea
          name="message"
          rows={6}
          defaultValue={v?.message}
          aria-invalid={!!err.message}
          aria-describedby={err.message ? "message-error" : undefined}
          className={cx(fieldStyles(!!err.message), "resize-y")}
        />
      </Field>

      {/* Honeypot field for bots — hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={cx(buttonStyles("primary"), "disabled:opacity-60")}
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
