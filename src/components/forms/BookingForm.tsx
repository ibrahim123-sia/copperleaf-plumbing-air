"use client";

import { useActionState, useEffect, useState } from "react";
import { submitBooking, type FormState } from "@/app/actions";
import type { Slot } from "@/lib/ghl/types";
import { company } from "@/content/company";
import { btnPrimary } from "../ui";
import { Field, Honeypot } from "./Fields";

const initial: FormState = { status: "idle" };

export function BookingForm() {
  const [state, action, pending] = useActionState(submitBooking, initial);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/slots")
      .then((r) => r.json())
      .then((d: { slots: Slot[] }) => alive && setSlots(d.slots ?? []))
      .catch(() => alive && setSlots([]));
    return () => {
      alive = false;
    };
  }, []);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-lg border border-success bg-white p-8">
        <h2 className="text-3xl text-success">You are on the list</h2>
        <p className="mt-3 text-lg">
          {state.slotLabel
            ? `We have you down for ${state.slotLabel} (Central). A technician will confirm shortly.`
            : "We got your request. A team member will reach out to confirm a time."}
        </p>
        <p className="mt-3 text-muted">{company.diagnostic}</p>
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
      <Field name="trade" label="What do you need help with?" as="select" error={e.trade}>
        <option value="">Select one</option>
        <option value="hvac">HVAC (AC or heating)</option>
        <option value="plumbing">Plumbing</option>
      </Field>
      <Field name="issue" label="What is going on?" as="textarea" error={e.issue} />

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">Preferred time (Central)</legend>
        {slots === null && <p className="text-muted">Loading open times…</p>}
        {slots?.length === 0 && <p className="text-muted">No open times to show. Send the form and we will reach out.</p>}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {slots?.map((s) => (
            <label
              key={s.start}
              className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                slot === s.start ? "border-copper bg-white ring-2 ring-copper" : "border-line bg-white"
              }`}
            >
              <input type="radio" name="slot" value={s.start} checked={slot === s.start} onChange={() => setSlot(s.start)} />
              {s.label}
            </label>
          ))}
        </div>
      </fieldset>

      {state.message && (
        <p role="alert" className="text-danger">
          {state.message}
        </p>
      )}
      <div>
        <button type="submit" disabled={pending} className={`${btnPrimary} disabled:opacity-60`}>
          {pending ? "Sending…" : "Request this visit"}
        </button>
        <p className="mt-3 text-sm text-muted">{company.diagnostic}</p>
      </div>
    </form>
  );
}
