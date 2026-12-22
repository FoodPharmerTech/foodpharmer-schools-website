import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { FormSkeleton } from "@/components/account/signup-start";
import { TrainingRequestPage } from "@/components/training/training-request-page";

export const metadata: Metadata = { title: "Book Teacher's Training Session" };

export default function Page() {
  return (
    <AccountShell aside="none">
      <Suspense fallback={<FormSkeleton rows={4} />}>
        <TrainingRequestPage />
      </Suspense>
    </AccountShell>
  );
}
