"use client";

import { useActionState, useEffect, useRef } from "react";
import { type ContactState, sendMessage } from "@/lib/contact-action";

type ContactFormProps = {
  email: string;
  buttonLabel: string;
  successMessage: string;
  errorMessage: string;
};

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", maxLength: 100 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "message", label: "Message", type: "textarea", autoComplete: "off", maxLength: 5000 },
] as const;

const inputStyle =
  "border-muted/50 bg-panel text-heading focus-visible:border-accent aria-invalid:border-unavailable mt-2 block w-full rounded-lg border px-4 py-2.5 text-base transition-colors duration-200";

const initialState: ContactState = { status: "idle" };

export function ContactForm({ email, buttonLabel, successMessage, errorMessage }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(sendMessage, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);

  // Move focus to whatever needs attention after the form comes back.
  useEffect(() => {
    if (state.status === "sent") successRef.current?.focus();
    if (state.status === "invalid") {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  if (state.status === "sent") {
    return (
      <p
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="border-available/40 bg-panel text-heading mt-8 rounded-lg border px-5 py-4"
      >
        {successMessage}
      </p>
    );
  }

  return (
    <form ref={formRef} action={formAction} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
      {fields.map(({ name, label, type, ...attributes }) => {
        const error = state.errors?.[name];
        const shared = {
          id: `contact-${name}`,
          name,
          required: true,
          defaultValue: state.values?.[name],
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `contact-${name}-error` : undefined,
          className: inputStyle,
          ...attributes,
        };
        return (
          <div key={name} className={type === "textarea" ? "sm:col-span-2" : undefined}>
            <label htmlFor={shared.id} className="text-heading text-sm font-medium">
              {label}
            </label>
            {type === "textarea" ? <textarea rows={5} {...shared} /> : <input type={type} {...shared} />}
            {error && (
              <p id={`contact-${name}-error`} className="text-unavailable mt-2 text-sm">
                {error}
              </p>
            )}
          </div>
        );
      })}

      {/* Trap for bots. Hidden from everyone else. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isPending}
          className="bg-accent text-background enabled:hover:bg-highlight rounded-full px-6 py-2.5 text-sm font-semibold transition-colors duration-300 disabled:cursor-wait disabled:opacity-60"
        >
          {isPending ? "Sending…" : buttonLabel || "Send message"}
        </button>
        <div role="alert">
          {state.status === "failed" && !isPending && (
            <p className="text-unavailable mt-4 text-sm">
              {errorMessage}{" "}
              <a href={`mailto:${email}`} className="text-heading underline underline-offset-4">
                {email}
              </a>
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
