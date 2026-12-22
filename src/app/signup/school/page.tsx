import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { FindSchoolGate } from "@/components/account/gates";
import { FormSkeleton } from "@/components/account/signup-start";

export const metadata: Metadata = { title: "Find your school" };

export default function FindSchoolPage() {
  return (
    <AccountShell aside="none">
      <StepTracker current={2} />
      <AccountHeading title="Is your school already on Food Pharmer?">
        If a colleague has registered it, join them. If not, register it.
      </AccountHeading>
      <FormCard>
        <Suspense fallback={<FormSkeleton rows={4} />}>
          <FindSchoolGate />
        </Suspense>
      </FormCard>
    </AccountShell>
  );
}
