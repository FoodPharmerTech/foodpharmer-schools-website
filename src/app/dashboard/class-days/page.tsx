import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { FormSkeleton } from "@/components/account/signup-start";
import { ClassDaysPage } from "@/components/class-days/class-days-page";

export const metadata: Metadata = { title: "Class days" };

export default function Page() {
  return (
    <AccountShell aside="none">
      <Suspense fallback={<FormSkeleton rows={3} />}>
        <ClassDaysPage />
      </Suspense>
    </AccountShell>
  );
}
