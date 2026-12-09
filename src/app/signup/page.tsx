import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { SignupStart } from "@/components/account/signup-start";

export const metadata: Metadata = {
  title: "Register your school",
  description:
    "Sign up for the free Food Pharmer Health in Schools pilot. It takes about two minutes.",
};

export default function SignupPage() {
  return (
    <AccountShell>
      <StepTracker current={1} />
      <AccountHeading
        eyebrow="Free pilot programme"
        title="Register your school"
      >
        First, a few details about you. It takes about a minute.
      </AccountHeading>
      <FormCard>
        <SignupStart />
      </FormCard>
    </AccountShell>
  );
}
