import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { VerifyCode } from "@/components/account/verify-code";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyPage() {
  return (
    <AccountShell>
      <StepTracker current={1} />
      <AccountHeading title="Check your email">
        Type in the code we just emailed you, so we know this address is yours.
      </AccountHeading>
      <FormCard>
        <VerifyCode />
      </FormCard>
    </AccountShell>
  );
}
