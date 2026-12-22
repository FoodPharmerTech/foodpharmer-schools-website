"use client";

import { useState } from "react";
import { Field, TextInput, describedBy } from "@/components/forms/fields";
import { emailTypoFix } from "@/lib/email-typo";

/**
 * Email box that offers to fix a likely typo ("gmial.com") once they leave
 * it. They can keep what they typed; the form asks until they choose.
 */
export function EmailField({
  id,
  value,
  onChange,
  error,
  kept,
  onKeep,
  autoComplete,
  label = "Email",
}: {
  id: string;
  label?: string;
  value: string;
  onChange: (email: string) => void;
  error?: string;
  /** Emails they have said are right, typo or not. */
  kept: string[];
  onKeep: (email: string) => void;
  autoComplete?: string;
}) {
  const [left, setLeft] = useState(true);
  const fix = kept.includes(value) ? undefined : emailTypoFix(value);
  const link =
    "min-h-11 font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink";

  return (
    <Field id={id} label={label} error={error}>
      <TextInput
        id={id}
        type="email"
        inputMode="email"
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => {
          setLeft(false);
          onChange(e.target.value);
        }}
        onBlur={() => setLeft(true)}
        {...describedBy(id, { error })}
      />
      <div role="status" className="empty:hidden">
        {fix && (left || error) && (
          <div className="rounded-card bg-mustard-wash px-4 pt-3 pb-1 text-[15px]">
            <p>
              Did you mean <strong className="break-all">{fix}</strong>?
            </p>
            <div className="flex flex-wrap gap-x-5">
              <button
                type="button"
                className={link}
                onClick={() => onChange(fix)}
              >
                Yes, change it
              </button>
              <button
                type="button"
                className={link}
                onClick={() => onKeep(value)}
              >
                No, mine is right
              </button>
            </div>
          </div>
        )}
      </div>
    </Field>
  );
}
