import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { RegisterSchool } from "@/components/account/register-school";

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
        <RegisterSchool />
      </FormCard>
    </AccountShell>
  );
}
