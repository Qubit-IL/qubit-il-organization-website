import type { ReactNode } from "react";
import { cx } from "./primitives";

/** Text input, select and textarea look. Red border when the field has an error. */
export function fieldStyles(invalid?: boolean) {
  return cx(
    "mt-2 w-full rounded-card border bg-surface px-4 py-2.5 text-base font-normal text-ink placeholder:text-subtle focus:border-accent focus:outline-none",
    invalid ? "border-danger" : "border-line-strong",
  );
}

/** A labelled form control with its error message underneath. Pass the control as children. */
export function Field({ label, error, errorId, children }: { label: string; error?: string; errorId?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      {children}
      {error && (
        <span id={errorId} className="mt-1 block text-xs font-normal text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

/** A form-level error above the fields. */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-card border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
      {children}
    </p>
  );
}
