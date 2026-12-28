import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AccountHeading,
  AccountShell,
  FormCard,
} from "@/components/account/account-shell";
import { SendSignedInToDashboard } from "@/components/account/gates";
import { LoginForm } from "@/components/account/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AccountShell aside="signup">
      <AccountHeading title="Welcome back">
        Log in with your password, or with a code sent to your email.
      </AccountHeading>
      <FormCard>
        <Suspense>
          <SendSignedInToDashboard />
        </Suspense>
        <LoginForm />
      </FormCard>
    </AccountShell>
  );
}
