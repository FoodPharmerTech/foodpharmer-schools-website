import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { FindSchool } from "@/components/account/find-school";

export const metadata: Metadata = { title: "Find your school" };

export default function FindSchoolPage() {
  return (
    <AccountShell aside="none">
      <StepTracker current={2} />
      <AccountHeading title="Is your school already on Food Pharmer?">
        If a colleague has registered it, join them. If not, register it.
      </AccountHeading>
      <FormCard>
        <FindSchool />
      </FormCard>
    </AccountShell>
  );
}
