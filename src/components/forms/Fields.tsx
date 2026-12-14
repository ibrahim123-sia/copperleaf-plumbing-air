import type { ReactNode } from "react";
import { input, label } from "../ui";

export function Field({
  name,
  label: text,
  error,
  type = "text",
  autoComplete,
  inputMode,
  required = true,
  as = "input",
  children,
}: {
  name: string;
  label: string;
  error?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "tel" | "numeric" | "email" | "text";
  required?: boolean;
  as?: "input" | "textarea" | "select";
  children?: ReactNode;
}) {
  const common = {
    id: name,
    name,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-err` : undefined,
    className: input,
  };
  return (
    <div>
      <label htmlFor={name} className={label}>
        {text}
      </label>
      {as === "textarea" ? (
        <textarea {...common} rows={4} maxLength={1000} />
      ) : as === "select" ? (
        <select {...common}>{children}</select>
      ) : (
        <input {...common} type={type} autoComplete={autoComplete} inputMode={inputMode} />
      )}
      {error && (
        <p id={`${name}-err`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Hidden from people, visible to bots. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label htmlFor="company_website">Leave this field empty</label>
      <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
