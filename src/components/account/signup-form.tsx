"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/brand/button";
import {
  Field,
  PasswordInput,
  PhoneInput,
  Select,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import { site } from "@/config/site";
import { staffRoles } from "@/content/registration";
import { type SignupDraft, saveSignupDraft } from "@/lib/signup-draft";
import {
  type Errors,
  PASSWORD_MIN,
  hasErrors,
  isEmail,
  isIndianMobile,
} from "@/lib/validate";

type Values = NonNullable<SignupDraft["account"]> & {
  password: string;
  consent: boolean;
};
type Key = keyof Values;

function validate(v: Values): Errors<Key> {
  return {
    name: v.name.trim() ? undefined : "Please enter your full name.",
    email: isEmail(v.email) ? undefined : "Please enter a valid email address.",
    phone: isIndianMobile(v.phone)
      ? undefined
      : "Please enter a 10-digit mobile number.",
    role: v.role ? undefined : "Please choose your role.",
    schoolName: v.schoolName.trim()
      ? undefined
      : "Please enter your school's name.",
    password:
      v.password.length >= PASSWORD_MIN
        ? undefined
        : `Use at least ${PASSWORD_MIN} characters.`,
    consent: v.consent ? undefined : "Please agree to continue.",
  };
}

/** Step 1: who you are. Kept short so we always get a way to reach you. */
export function SignupForm({ initial }: { initial?: SignupDraft["account"] }) {
  const router = useRouter();
  const [values, setValues] = useState<Values>({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
    role: initial?.role ?? "",
    schoolName: initial?.schoolName ?? "",
    password: "",
    consent: false,
  });
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends Key>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = validate(values);
    setErrors(next);
    if (hasErrors(next)) {
      const first = Object.keys(next).find((k) => next[k as Key]);
      document
        .getElementById(first === "consent" ? "consent" : `su-${first}`)
        ?.focus();
      return;
    }
    setSubmitting(true);
    // TODO(backend): create the Supabase account and send the WhatsApp code.
    // The password is never saved in the browser.
    const account = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone,
      role: values.role,
      schoolName: values.schoolName.trim(),
    };
    saveSignupDraft({
      account,
      verified: false,
    });
    router.push("/signup/verify");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <Field id="su-name" label="Full name" error={errors.name}>
        <TextInput
          id="su-name"
          autoComplete="name"
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          {...describedBy("su-name", { error: errors.name })}
        />
      </Field>

      <Field id="su-email" label="Email" error={errors.email}>
        <TextInput
          id="su-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          {...describedBy("su-email", { error: errors.email })}
        />
      </Field>

      <Field
        id="su-phone"
        label="Mobile number"
        error={errors.phone}
        hint="Use your WhatsApp number. We'll send a 6-digit code there to confirm it's you."
      >
        <PhoneInput
          id="su-phone"
          value={values.phone}
          onChange={(digits) => set("phone", digits)}
          {...describedBy("su-phone", { hint: true, error: errors.phone })}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="su-role" label="Your role" error={errors.role}>
          <Select
            id="su-role"
            placeholder="Choose one"
            options={staffRoles}
            value={values.role}
            onChange={(e) => set("role", e.target.value)}
            {...describedBy("su-role", { error: errors.role })}
          />
        </Field>
        <Field id="su-schoolName" label="School name" error={errors.schoolName}>
          <TextInput
            id="su-schoolName"
            autoComplete="organization"
            placeholder="e.g. Sunrise Public School"
            value={values.schoolName}
            onChange={(e) => set("schoolName", e.target.value)}
            {...describedBy("su-schoolName", { error: errors.schoolName })}
          />
        </Field>
      </div>

      <Field
        id="su-password"
        label="Create a password"
        hint={`At least ${PASSWORD_MIN} characters. Anything you'll remember.`}
        error={errors.password}
      >
        <PasswordInput
          id="su-password"
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => set("password", e.target.value)}
          {...describedBy("su-password", {
            hint: true,
            error: errors.password,
          })}
        />
      </Field>

      <div className="grid gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-ink-soft">
          <input
            id="consent"
            type="checkbox"
            checked={values.consent}
            onChange={(e) => set("consent", e.target.checked)}
            className="mt-1 size-4 shrink-0 accent-ink"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "consent-error" : undefined}
          />
          <span>
            I agree to the{" "}
            <Link
              href={site.routes.privacy}
              className="text-ink underline underline-offset-4"
            >
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              href={site.routes.terms}
              className="text-ink underline underline-offset-4"
            >
              Terms
            </Link>
            , and to Food Pharmer contacting me about the programme.
          </span>
        </label>
        {errors.consent && (
          <p id="consent-error" className="text-sm font-medium text-chilli">
            {errors.consent}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="mustard"
        size="lg"
        className="mt-2 w-full"
        disabled={submitting}
      >
        Continue <ArrowRight className="size-5" aria-hidden />
      </Button>
    </form>
  );
}
