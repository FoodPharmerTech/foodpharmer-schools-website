import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { FormSkeleton } from "@/components/account/signup-start";
import { DocsPage } from "@/components/docs/docs-page";

export const metadata: Metadata = { title: "School documents" };

export default function Page(props: PageProps<"/dashboard/documents">) {
  return (
    <AccountShell aside="none" width="wide">
      <Suspense fallback={<FormSkeleton rows={3} />}>
        <DocsPage searchParams={props.searchParams} />
      </Suspense>
    </AccountShell>
  );
}
