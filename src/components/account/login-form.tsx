"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import {
  loginWithPassword,
  sendLoginCode,
  verifyLoginCode,
} from "@/app/actions/account";
import { CodeForm } from "@/components/account/verify-phone";
import { Button } from "@/components/brand/button";
import {
  Field,
  Notice,
  PasswordInput,
  PhoneInput,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import { cn } from "@/lib/cn";
import { isEmail, isIndianMobile } from "@/lib/validate";

type Method = "password" | "code";

/** Log in with email + password, or mobile + a WhatsApp code. */
export function LoginForm() {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    phone?: string;
  }>({});
  const [forgot, setForgot] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [testCode, setTestCode] = useState<string>();

  // The server action set the login cookies, which already clears the
  // browser's page cache, so one navigation is enough.
  const loggedIn = (to = "/dashboard") => {
    router.replace(to);
  };

  function switchTo(next: Method) {
    setMethod(next);
    setErrors({});
    setFormError(undefined);
    setCodeSent(false);
    if (next === "password") setForgot(false);
  }

  async function onPasswordLogin(e: FormEvent) {
    e.preventDefault();
    const next = {
      email: isEmail(email) ? undefined : "Please enter a valid email address.",
      password: password ? undefined : "Please enter your password.",
    };
    setErrors(next);
    if (next.email || next.password) return;
    setBusy(true);
    setFormError(undefined);
    const result = await loginWithPassword(email, password);
    if (result.ok) return loggedIn(result.to);
    setBusy(false);
    setFormError(result.error);
  }

  async function onSendCode(e: FormEvent) {
    e.preventDefault();
    if (!isIndianMobile(phone)) {
      setErrors({ phone: "Please enter a 10-digit mobile number." });
      return;
    }
    setErrors({});
    setBusy(true);
    const result = await sendLoginCode(phone);
    setBusy(false);
    if (!result.ok) {
      setErrors({ phone: result.error });
      return;
    }
    setTestCode(result.testCode);
    setCodeSent(true);
  }

  const emailField = (
    <Field id="li-email" label="Email" error={errors.email}>
      <TextInput
        id="li-email"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setErrors((er) => ({ ...er, email: undefined }));
        }}
        {...describedBy("li-email", { error: errors.email })}
      />
    </Field>
  );

  return (
    <div className="grid gap-6">
      <div
        role="tablist"
        aria-label="How do you want to log in?"
        className="grid grid-cols-2 gap-1 rounded-card bg-cream p-1"
      >
        {(
          [
            ["password", "Password"],
            ["code", "WhatsApp code"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={method === value}
            onClick={() => switchTo(value)}
            className={cn(
              "h-11 rounded-[calc(var(--radius-card)-2px)] text-[15px] font-semibold transition-colors",
              method === value
                ? "bg-paper text-ink shadow-[0_1px_2px_rgb(17_17_16/0.08)]"
                : "text-ink-muted hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {method === "password" && (
        <form
          onSubmit={onPasswordLogin}
          noValidate
          className="grid gap-5"
          role="tabpanel"
        >
          {formError && <Notice tone="error">{formError}</Notice>}
          {emailField}
          <Field id="li-password" label="Password" error={errors.password}>
            <PasswordInput
              id="li-password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((er) => ({ ...er, password: undefined }));
              }}
              {...describedBy("li-password", { error: errors.password })}
            />
          </Field>
          <Button
            type="submit"
            variant="mustard"
            size="lg"
            className="w-full"
            disabled={busy}
          >
            Log in
          </Button>
          <p className="text-center text-sm text-ink-soft">
            Forgot your password?{" "}
            <button
              type="button"
              onClick={() => {
                switchTo("code");
                setForgot(true);
              }}
              className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              Log in with a WhatsApp code
            </button>
          </p>
        </form>
      )}

      {method === "code" && !codeSent && (
        <form
          onSubmit={onSendCode}
          noValidate
          className="grid gap-5"
          role="tabpanel"
        >
          {forgot && (
            <Notice>
              No problem. Log in with a code on WhatsApp, then set a new
              password from your account.
            </Notice>
          )}
          <Field
            id="li-phone"
            label="Mobile number"
            error={errors.phone}
            hint="The WhatsApp number you signed up with."
          >
            <PhoneInput
              id="li-phone"
              value={phone}
              onChange={(digits) => {
                setPhone(digits);
                setErrors((er) => ({ ...er, phone: undefined }));
              }}
              {...describedBy("li-phone", { hint: true, error: errors.phone })}
            />
          </Field>
          <Button
            type="submit"
            variant="mustard"
            size="lg"
            className="w-full"
            disabled={busy}
          >
            Send me a code
          </Button>
        </form>
      )}

      {method === "code" && codeSent && (
        <div className="grid gap-4" role="tabpanel">
          <CodeForm
            phone={phone}
            submitLabel="Log in"
            testCode={testCode}
            verify={(code) => verifyLoginCode(phone, code)}
            resend={() => sendLoginCode(phone)}
            onVerified={() => loggedIn()}
          />
          <button
            type="button"
            onClick={() => setCodeSent(false)}
            className="justify-self-center text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4"
          >
            Use a different number
          </button>
        </div>
      )}
    </div>
  );
}
