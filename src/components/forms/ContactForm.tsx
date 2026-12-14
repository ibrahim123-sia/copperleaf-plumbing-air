"use client";

import { useActionState } from "react";
import { submitContact, type FormState } from "@/app/actions";
import { btnPrimary } from "../ui";
import { Field, Honeypot } from "./Fields";

const initial: FormState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initial);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-lg border border-success bg-white p-8">
        <h2 className="text-3xl text-success">Message sent</h2>
        <p className="mt-3 text-lg">Thanks. A team member will get back to you soon.</p>
      </div>
    );
  }

  const e = state.errors ?? {};
  return (
    <form action={action} className="relative grid gap-5" noValidate>
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Full name" error={e.name} autoComplete="name" />
        <Field name="phone" label="Phone" type="tel" inputMode="tel" autoComplete="tel" error={e.phone} />
        <Field name="email" label="Email" type="email" inputMode="email" autoComplete="email" error={e.email} />
        <Field name="zip" label="ZIP code" inputMode="numeric" autoComplete="postal-code" error={e.zip} />
      </div>
      <Field name="message" label="How can we help?" as="textarea" error={e.message} />
      {state.message && (
        <p role="alert" className="text-danger">
          {state.message}
        </p>
      )}
      <div>
        <button type="submit" disabled={pending} className={`${btnPrimary} disabled:opacity-60`}>
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
