import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { Dashboard } from "@/components/account/dashboard";

export const metadata: Metadata = { title: "Your school" };

export default function DashboardPage() {
  return (
    <AccountShell aside="none" width="wide">
      <Dashboard />
    </AccountShell>
  );
}
