"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
  type ActionResult,
  resendSignupCode,
  verifySignupCode,
} from "@/app/actions/account";
import { FormSkeleton } from "@/components/account/signup-start";
import { Button } from "@/components/brand/button";
import {
  CodeInput,
  Field,
  Notice,
  describedBy,
} from "@/components/forms/fields";
import { saveSignupDraft, useSignupDraft } from "@/lib/signup-draft";

const RESEND_AFTER = 60;

/** Counts down to 0, one second at a time. Restart by changing `key`. */
export function useCountdown(seconds: number, key: number) {
  const [state, setState] = useState({ key, left: seconds });
  // A new key restarts the count straight away (adjusting state in render).
  if (state.key !== key) setState({ key, left: seconds });

  useEffect(() => {
    const timer = setInterval(() => {
      setState((s) => (s.left > 0 ? { ...s, left: s.left - 1 } : s));
    }, 1000);
    return () => clearInterval(timer);
  }, [key]);

  return state.key === key ? state.left : seconds;
}

/** Shows a 10-digit Indian mobile as "+91 98765 43210". */
export function formatMobile(digits: string) {
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`.trim();
}

/**
 * Enter the 6-digit code we sent on WhatsApp. Shared by sign-up and code
 * login. `verify` and `resend` ask the server.
 */
export function CodeForm({
  phone,
  verify,
  resend,
  onVerified,
  testCode,
  submitLabel = "Verify number",
}: {
  phone: string;
  verify: (code: string) => Promise<ActionResult>;
  resend: () => Promise<ActionResult>;
  onVerified: () => void;
  /** Local testing only, while WhatsApp isn't connected. */
  testCode?: string;
  submitLabel?: string;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [sends, setSends] = useState(0);
  const [resent, setResent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shownCode, setShownCode] = useState(testCode);
  const left = useCountdown(RESEND_AFTER, sends);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Enter all 6 digits from WhatsApp.");
      return;
    }
    setBusy(true);
    const result = await verify(code);
    if (result.ok) return onVerified();
    setBusy(false);
    setError(result.error);
  }

  async function onResend() {
    setBusy(true);
    const result = await resend();
    setBusy(false);
    setCode("");
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setShownCode(result.testCode);
    setSends((n) => n + 1);
    setResent(true);
    setError(undefined);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <Notice>
        We sent a 6-digit code on WhatsApp to{" "}
        <strong className="whitespace-nowrap">{formatMobile(phone)}</strong>. It
        can take a minute to arrive.
      </Notice>
      {shownCode && (
        <p className="rounded-card border border-dashed border-ink/30 px-4 py-3 text-sm text-ink-soft">
          Test mode (this computer only): WhatsApp isn&rsquo;t connected yet, so
          here is the code: <strong className="font-sans">{shownCode}</strong>
        </p>
      )}
      <Field id="code" label="Code from WhatsApp" error={error}>
        <CodeInput
          id="code"
          value={code}
          autoFocus
          onChange={(v) => {
            setCode(v);
            setError(undefined);
          }}
          {...describedBy("code", { error })}
        />
      </Field>
      <Button
        type="submit"
        variant="mustard"
        size="lg"
        className="w-full"
        disabled={busy}
      >
        {submitLabel}
      </Button>
      <p className="text-center text-sm text-ink-soft" aria-live="polite">
        {left > 0 ? (
          <>
            {resent ? "New code sent. " : "Didn\u2019t get it? "}You can ask for
            another in <span className="font-sans tabular-nums">{left}s</span>.
          </>
        ) : (
          <>
            Didn&rsquo;t get it?{" "}
            <button
              type="button"
              onClick={onResend}
              disabled={busy}
              className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              Send a new code
            </button>
          </>
        )}
      </p>
    </form>
  );
}

/** Sign-up: confirm the mobile number before going on to the school. */
export function VerifyPhone() {
  const router = useRouter();
  const draft = useSignupDraft();
  if (draft === undefined) return <FormSkeleton rows={2} />;
  const account = draft.account;
  if (!account) {
    return (
      <div className="grid gap-5">
        <Notice tone="error">
          We couldn&rsquo;t find your details. Please start again from step 1.
        </Notice>
        <Link
          href="/signup"
          className="font-semibold underline underline-offset-4"
        >
          Go to step 1
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <CodeForm
        phone={account.phone}
        testCode={draft.testCode}
        verify={(code) => verifySignupCode(account.phone, code)}
        resend={() => resendSignupCode(account.phone)}
        onVerified={() => {
          saveSignupDraft({ verified: true, testCode: undefined });
          router.push("/signup/school");
          router.refresh();
        }}
      />
      <p className="text-center text-sm text-ink-soft">
        Wrong number?{" "}
        <Link
          href="/signup"
          className="font-semibold text-ink underline decoration-ink/30 underline-offset-4"
        >
          Change it
        </Link>
      </p>
    </div>
  );
}
