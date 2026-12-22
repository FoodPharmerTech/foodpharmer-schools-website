import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { FormSkeleton } from "@/components/account/signup-start";
import { VideoPage } from "@/components/dashboard/video-page";

export const metadata: Metadata = { title: "Class video" };

export default function Page() {
  return (
    <AccountShell aside="none" width="wide">
      <Suspense fallback={<FormSkeleton rows={3} />}>
        <VideoPage />
      </Suspense>
    </AccountShell>
  );
}
