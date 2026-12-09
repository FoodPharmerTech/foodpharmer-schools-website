import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
  FormCard,
} from "@/components/account/account-shell";
import { LoginForm } from "@/components/account/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AccountShell aside="signup">
      <AccountHeading title="Welcome back">
        Log in with your password, or with a code sent to your email.
      </AccountHeading>
      <FormCard>
        <LoginForm />
      </FormCard>
    </AccountShell>
  );
}
