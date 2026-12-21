"use client";

import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import type { Option } from "@/content/registration";
import { cn } from "@/lib/cn";
import { mobileDigits } from "@/lib/validate";

const inputBase =
  "h-12 w-full rounded-card border border-ink/20 bg-paper px-4 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink focus:outline-none focus:ring-3 focus:ring-mustard/50 aria-invalid:border-chilli aria-invalid:focus:ring-chilli/20";

/** Label, optional hint and error message around one input. */
export function Field({
  id,
  label,
  hint,
  error,
  optional,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <label htmlFor={id} className="text-[15px] font-semibold text-ink">
        {label}
        {optional && (
          <span className="font-normal text-ink-muted"> (optional)</span>
        )}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm font-medium text-chilli">
      {message}
    </p>
  );
}

/** aria props that tie an input to its Field's hint and error. */
export function describedBy(
  id: string,
  opts: { hint?: boolean; error?: string },
) {
  const ids = [opts.hint && `${id}-hint`, opts.error && `${id}-error`].filter(
    Boolean,
  );
  return {
    "aria-invalid": opts.error ? true : undefined,
    "aria-describedby": ids.length ? ids.join(" ") : undefined,
  } as const;
}

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputBase, className)} {...props} />;
}

export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        inputBase,
        "h-auto min-h-28 py-3 leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  placeholder,
  options,
  ...props
}: ComponentProps<"select"> & {
  placeholder: string;
  options: readonly (string | Option)[];
}) {
  return (
    <select
      className={cn(
        inputBase,
        "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23111110%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10",
        className,
      )}
      {...props}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => {
        const opt = typeof o === "string" ? { value: o, label: o } : o;
        return (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        );
      })}
    </select>
  );
}

/** Indian mobile number: fixed +91 prefix, 10 digits. */
export function PhoneInput({
  className,
  onChange,
  ...props
}: Omit<ComponentProps<"input">, "onChange" | "type"> & {
  onChange: (digits: string) => void;
}) {
  return (
    <div className={cn("flex", className)}>
      <span className="inline-flex h-12 items-center rounded-l-card border border-r-0 border-ink/20 bg-cream px-3 font-sans text-sm text-ink-soft tabular-nums">
        +91
      </span>
      <input
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        className={cn(inputBase, "rounded-l-none")}
        // No maxLength: it would cut "+91 98765 43210" short.
        onChange={(e) => onChange(mobileDigits(e.target.value))}
        {...props}
      />
    </div>
  );
}

/** Indian PIN code: digits only, 6 at most. */
export function PincodeInput({
  onChange,
  ...props
}: Omit<ComponentProps<"input">, "onChange"> & {
  onChange: (digits: string) => void;
}) {
  return (
    <TextInput
      inputMode="numeric"
      autoComplete="postal-code"
      placeholder="e.g. 400001"
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
      {...props}
    />
  );
}

export function PasswordInput({
  className,
  ...props
}: ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  return (
    <div className={cn("relative", className)}>
      <input
        type={shown ? "text" : "password"}
        className={cn(inputBase, "pr-12")}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-ink-muted hover:text-ink"
      >
        {shown ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
}

/**
 * One box for the 6-digit WhatsApp code; phones can fill it in for you. No
 * maxLength: it would cut a pasted "123 456" before the space is removed.
 */
export function CodeInput({
  onChange,
  className,
  ...props
}: Omit<ComponentProps<"input">, "onChange"> & {
  onChange: (code: string) => void;
}) {
  return (
    <input
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="••••••"
      className={cn(
        inputBase,
        "h-16 text-center font-sans text-3xl tracking-[0.5em] tabular-nums placeholder:tracking-[0.5em]",
        className,
      )}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
      {...props}
    />
  );
}

/** A set of radio buttons or checkboxes shown as tappable cards. */
export function ChoiceGroup({
  name,
  legend,
  hint,
  error,
  type,
  options,
  value,
  onChange,
  columns = 2,
}: {
  name: string;
  legend: ReactNode;
  hint?: ReactNode;
  error?: string;
  type: "radio" | "checkbox";
  options: Option[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  columns?: 1 | 2 | 3;
}) {
  const selected = Array.isArray(value) ? value : value ? [value] : [];
  const toggle = (v: string) => {
    if (type === "radio") return onChange(v);
    onChange(
      selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v],
    );
  };

  return (
    <fieldset
      className="grid gap-2"
      aria-describedby={error ? `${name}-error` : undefined}
    >
      <legend className="mb-2 text-[15px] font-semibold text-ink">
        {legend}
      </legend>
      {hint && <p className="-mt-1 mb-1 text-sm text-ink-muted">{hint}</p>}
      <div
        className={cn(
          "grid gap-2",
          columns === 2 && "sm:grid-cols-2",
          columns === 3 && "sm:grid-cols-3",
        )}
      >
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex min-h-12 cursor-pointer items-center gap-3 rounded-card border bg-paper px-4 py-3 text-[15px] transition-colors hover:border-ink/50",
              "has-checked:border-ink has-checked:bg-mustard-wash has-focus-visible:ring-3 has-focus-visible:ring-mustard/50",
              error ? "border-chilli/60" : "border-ink/20",
            )}
          >
            <input
              type={type}
              name={name}
              value={o.value}
              checked={selected.includes(o.value)}
              onChange={() => toggle(o.value)}
              className="size-4 shrink-0 accent-ink"
            />
            {o.label}
          </label>
        ))}
      </div>
      <FieldError id={`${name}-error`} message={error} />
    </fieldset>
  );
}

/** Message box above a form: errors, or "we sent you a code". */
export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "error";
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-card border px-4 py-3 text-[15px] leading-relaxed",
        tone === "error"
          ? "border-chilli/40 bg-chilli/5 text-ink"
          : "border-mustard/60 bg-mustard-wash text-ink",
      )}
    >
      {children}
    </div>
  );
}
