"use client";

import { SignupForm } from "@/components/account/signup-form";
import { useSignupDraft } from "@/lib/signup-draft";

/** Waits for any saved answers, then shows step 1 filled in with them. */
export function SignupStart() {
  const draft = useSignupDraft();
  if (draft === undefined) return <FormSkeleton />;
  return <SignupForm initial={draft.account} />;
}

export function FormSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="grid gap-5" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid gap-2">
          <div className="h-4 w-28 rounded bg-line" />
          <div className="h-12 rounded-card bg-cream" />
        </div>
      ))}
    </div>
  );
}
