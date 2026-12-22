"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { changePassword, logOut } from "@/app/actions/account";
import { Button } from "@/components/brand/button";
import {
  Field,
  Notice,
  PasswordInput,
  describedBy,
} from "@/components/forms/fields";
import { clearSignupDraft } from "@/lib/signup-draft";
import { PASSWORD_MIN } from "@/lib/validate";

export function LogOutButton() {
  const router = useRouter();
  return (
    <Button
      variant="link"
      className="justify-self-start"
      onClick={async () => {
        await logOut();
        clearSignupDraft();
        router.push("/");
        router.refresh();
      }}
    >
      Log out
    </Button>
  );
}

/** For people who logged in with a WhatsApp code after forgetting it. */
export function ChangePassword() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < PASSWORD_MIN) {
      setError(`Use at least ${PASSWORD_MIN} characters.`);
      return;
    }
    setBusy(true);
    const result = await changePassword(password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPassword("");
    setSaved(true);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {saved && <Notice>Your new password is saved.</Notice>}
      <Field
        id="new-password"
        label="New password"
        hint={`At least ${PASSWORD_MIN} characters.`}
        error={error}
      >
        <PasswordInput
          id="new-password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError(undefined);
            setSaved(false);
          }}
          {...describedBy("new-password", { hint: true, error })}
        />
      </Field>
      <Button
        type="submit"
        variant="outline"
        className="justify-self-start"
        disabled={busy}
      >
        Save new password
      </Button>
    </form>
  );
}
