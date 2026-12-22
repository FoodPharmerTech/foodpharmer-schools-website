import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AccountHeading,
  AccountShell,
  FormCard,
  StepTracker,
} from "@/components/account/account-shell";
import { SendSignedInToDashboard } from "@/components/account/gates";
import { SignupStart } from "@/components/account/signup-start";

export const metadata: Metadata = {
  title: "Register your school",
  description:
    "Sign up your school for Food Pharmer Health in Schools. It takes about two minutes.",
};

export default function SignupPage() {
  return (
    <AccountShell>
      <StepTracker current={1} />
      <AccountHeading title="Register your school">
        First, a few details about you. It takes about a minute.
      </AccountHeading>
      <FormCard>
        <Suspense>
          <SendSignedInToDashboard />
        </Suspense>
        <SignupStart />
      </FormCard>
    </AccountShell>
  );
}
