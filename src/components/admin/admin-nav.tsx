"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/schools", label: "Schools" },
  { href: "/admin/training", label: "Training" },
  { href: "/admin/class-days", label: "Class days" },
  { href: "/admin/certificates", label: "Certificates" },
  { href: "/admin/documents", label: "Documents" },
  { href: "/admin/people", label: "People" },
  { href: "/admin/team", label: "Team" },
  { href: "/admin/settings", label: "Settings" },
];

/** The tabs, with the current page underlined. */
export function AdminNav() {
  return <AdminTabs path={usePathname()} />;
}

/** Shown before the page address is known (no tab underlined). */
export function AdminTabs({ path }: { path?: string }) {
  return (
    <nav aria-label="Admin" className="-mb-px flex gap-1 overflow-x-auto">
      {tabs.map((t) => {
        const active =
          path !== undefined &&
          (t.href === "/admin" ? path === "/admin" : path.startsWith(t.href));
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 border-b-2 px-3 py-3 text-[15px] transition-colors",
              active
                ? "border-mustard font-semibold text-ink"
                : "border-transparent text-ink-muted hover:text-ink",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
