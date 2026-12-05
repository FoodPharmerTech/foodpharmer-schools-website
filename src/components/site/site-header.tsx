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
    <header className="sticky top-0 z-50 border-b border-white/10 bg-fp-black/95 backdrop-blur supports-[backdrop-filter]:bg-fp-black/80">
      <Container className="flex h-16 items-center justify-between gap-6 sm:h-[72px]">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-[15px] font-medium text-white/75 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ButtonLink href={site.routes.login} variant="outline-dark">
            Log in
          </ButtonLink>
          <ButtonLink href={site.routes.signup}>
            Register your school
          </ButtonLink>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-white lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </Container>

      {open && (
        <div
          id="mobile-menu"
          className="border-t border-white/10 bg-fp-black lg:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile">
              <ul className="flex flex-col">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block py-3 text-lg font-medium text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-4 grid gap-3 pb-2">
              <ButtonLink href={site.routes.signup} size="lg">
                Register your school
              </ButtonLink>
              <ButtonLink
                href={site.routes.login}
                variant="outline-dark"
                size="lg"
              >
                Log in
              </ButtonLink>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
