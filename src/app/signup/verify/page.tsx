import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { VerifyEmail } from "@/components/account/verify-email";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyPage() {
  return (
    <AccountShell>
      <StepTracker current={1} />
      <AccountHeading title="Check your email">
        Type in the code we just sent, so we know this email is yours.
      </AccountHeading>
      <FormCard>
        <VerifyEmail />
      </FormCard>
    </AccountShell>
  );
}
