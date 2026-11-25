"use client";

import { useActionState } from "react";
import { sendContact, type ContactState } from "./actions";
import { cx } from "@/components/ui/primitives";

const TOPICS = ["General", "Join the community", "Membership & partnerships", "Leap launchpad", "Quantum Fellows", "Workshops & school lectures", "Ecosystem directory", "Press"];
const initial: ContactState = { status: "idle" };

const field =
  "mt-2 w-full rounded-[3px] border bg-surface px-3.5 py-2.5 text-ink placeholder:text-subtle focus:border-accent focus:outline-none";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-card border border-accent/40 bg-surface p-8">
        <p className="text-xl font-semibold">Message sent</p>
        <p className="mt-2 text-muted">{state.message}</p>
      </div>
    );
  }

  const err = state.errors ?? {};
  const v = state.values;

  return (
    <form action={action} noValidate className="space-y-5">
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-[3px] border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {state.message}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Name
          <input
            name="name"
            autoComplete="name"
            defaultValue={v?.name}
            aria-invalid={!!err.name}
            aria-describedby={err.name ? "name-error" : undefined}
            className={cx(field, err.name ? "border-danger" : "border-line")}
          />
          {err.name && <span id="name-error" className="mt-1 block text-xs font-normal text-danger">{err.name}</span>}
        </label>
        <label className="block text-sm font-semibold">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={v?.email}
            aria-invalid={!!err.email}
            aria-describedby={err.email ? "email-error" : undefined}
            className={cx(field, err.email ? "border-danger" : "border-line")}
          />
          {err.email && <span id="email-error" className="mt-1 block text-xs font-normal text-danger">{err.email}</span>}
        </label>
      </div>

      <label className="block text-sm font-semibold">
        Topic
        <select
          name="topic"
          defaultValue={v?.topic ?? "General"}
          aria-invalid={!!err.topic}
          className={cx(field, err.topic ? "border-danger" : "border-line")}
        >
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-semibold">
        Message
        <textarea
          name="message"
          rows={6}
          defaultValue={v?.message}
          aria-invalid={!!err.message}
          aria-describedby={err.message ? "message-error" : undefined}
          className={cx(field, "resize-y", err.message ? "border-danger" : "border-line")}
        />
        {err.message && (
          <span id="message-error" className="mt-1 block text-xs font-normal text-danger">{err.message}</span>
        )}
      </label>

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
        className="inline-flex items-center gap-2 rounded-[3px] bg-accent px-5 py-2.5 font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
