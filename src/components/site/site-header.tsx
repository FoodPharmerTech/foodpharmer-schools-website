"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/brand/button";
import { Container } from "@/components/brand/layout";
import { navLinks, site } from "@/config/site";
import { Logo } from "./logo";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b-[3px] border-ink bg-paper">
      <Container className="flex h-[72px] items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-full px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-mustard-wash focus-visible:outline-2 focus-visible:outline-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ButtonLink href={site.routes.login} variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink href={site.routes.signup} variant="mustard">
            Register your school
          </ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-full border-2 border-ink bg-mustard lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </Container>

      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b-[3px] border-ink bg-paper lg:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile">
              <ul className="flex flex-col">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block border-b border-ink/15 py-3.5 text-xl font-extrabold font-display"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-5 grid gap-3 pb-3">
              <ButtonLink href={site.routes.signup} variant="mustard" size="lg">
                Register your school
              </ButtonLink>
              <ButtonLink href={site.routes.login} variant="paper" size="lg">
                Log in
              </ButtonLink>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
