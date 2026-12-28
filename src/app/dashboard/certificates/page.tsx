import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { FormSkeleton } from "@/components/account/signup-start";
import { CertificatesPage } from "@/components/certificates/certificates-page";

export const metadata: Metadata = { title: "Certificates" };

export default function Page() {
  return (
    <AccountShell aside="none" width="wide">
      <Suspense fallback={<FormSkeleton rows={3} />}>
        <CertificatesPage />
      </Suspense>
    </AccountShell>
  );
}
