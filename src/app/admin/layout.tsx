import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";
import { AdminNav, AdminTabs } from "@/components/admin/admin-nav";
import { Container } from "@/components/brand/layout";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  title: { default: "Team", template: "%s · Team · Food Pharmer" },
  robots: { index: false, follow: false },
};

/**
 * Food Pharmer's team pages. Every page checks the signed-in person is on
 * the team (requireAdmin) before reading anything.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="border-b border-line bg-paper">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Logo />
          <span className="eyebrow text-mustard-ink">Team</span>
        </Container>
        <Container>
          <Suspense fallback={<AdminTabs />}>
            <AdminNav />
          </Suspense>
        </Container>
      </header>
      <main id="main" className="flex-1 py-8 sm:py-10">
        <Container>{children}</Container>
      </main>
    </div>
  );
}
