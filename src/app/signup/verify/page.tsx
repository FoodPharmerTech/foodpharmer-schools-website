import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { VerifyPhone } from "@/components/account/verify-phone";

export const metadata: Metadata = { title: "Check WhatsApp" };

export default function VerifyPage() {
  return (
    <AccountShell>
      <StepTracker current={1} />
      <AccountHeading title="Check WhatsApp">
        Type in the code we just sent on WhatsApp, so we know this number is
        yours.
      </AccountHeading>
      <FormCard>
        <VerifyPhone />
      </FormCard>
    </AccountShell>
  );
}
