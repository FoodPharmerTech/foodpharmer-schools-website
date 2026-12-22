import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { RegisterSchoolGate } from "@/components/account/gates";
import { FormSkeleton } from "@/components/account/signup-start";

export const metadata: Metadata = { title: "Register your school" };

export default function RegisterSchoolPage() {
  return (
    <AccountShell aside="none" width="wide">
      <StepTracker current={2} />
      <AccountHeading title="Tell us about your school">
        This helps our team plan the Health Day with you. It takes about two
        minutes.
      </AccountHeading>
      <FormCard>
        <Suspense fallback={<FormSkeleton rows={6} />}>
          <RegisterSchoolGate />
        </Suspense>
      </FormCard>
    </AccountShell>
  );
}
