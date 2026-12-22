import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { Dashboard } from "@/components/account/dashboard";
import { FormSkeleton } from "@/components/account/signup-start";

export const metadata: Metadata = { title: "Your school" };

export default function DashboardPage() {
  return (
    <AccountShell aside="none" width="wide">
      <Suspense fallback={<FormSkeleton rows={3} />}>
        <Dashboard />
      </Suspense>
    </AccountShell>
  );
}
