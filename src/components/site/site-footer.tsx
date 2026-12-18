import Link from "next/link";
import { Container } from "@/components/brand/layout";
import { navLinks, site } from "@/config/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper/70">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 sm:gap-12 sm:py-16 lg:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo tone="paper" />
          <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-paper">
            Teaching every child to read a food label.
          </p>
          <p className="mt-4 eyebrow">
            <span className="text-saffron">Label</span>{" "}
            <span className="text-paper">Padhega</span>{" "}
            <span className="text-india-green">India</span>
          </p>
          {/* Phones: the menu already has the page links, so keep only these two. */}
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 sm:hidden">
            <li>
              <Link href="/parents" className="hover:text-paper">
                For parents
              </Link>
            </li>
            <li>
              <a
                href="https://foodpharmer.health"
                target="_blank"
                rel="noreferrer"
                className="hover:text-paper"
              >
                Better for You picks ↗
              </a>
            </li>
          </ul>
        </div>

        <nav aria-label="Footer" className="hidden sm:block">
          <h2 className="eyebrow text-paper/50">Explore</h2>
          <ul className="mt-5 space-y-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-paper">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="https://foodpharmer.health"
                target="_blank"
                rel="noreferrer"
                className="hover:text-paper"
              >
                Better for You picks ↗
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow text-paper/50">Schools &amp; contact</h2>
          <ul className="mt-5 space-y-3">
            <li>
              <Link href={site.routes.signup} className="hover:text-paper">
                Register your school
              </Link>
            </li>
            <li>
              <Link href={site.routes.login} className="hover:text-paper">
                Log in
              </Link>
            </li>
            {site.contactEmail && (
              <li>
                <a
                  href={`mailto:${site.contactEmail}`}
                  className="hover:text-paper"
                >
                  {site.contactEmail}
                </a>
              </li>
            )}
            {site.contactPhone && (
              <li>
                <a
                  href={`tel:${site.contactPhone.replace(/\s/g, "")}`}
                  className="hover:text-paper"
                >
                  {site.contactPhone}
                </a>
              </li>
            )}
          </ul>
        </div>
      </Container>

      <div className="border-t border-paper/10">
        <Container className="flex flex-col gap-3 py-6 eyebrow text-paper/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© Food Pharmer · Label Padhega India</p>
          <ul className="flex gap-6">
            <li className="sm:hidden">
              <a href="#main" className="hover:text-paper">
                Back to top ↑
              </a>
            </li>
            <li>
              <Link href={site.routes.privacy} className="hover:text-paper">
                Privacy
              </Link>
            </li>
            <li>
              <Link href={site.routes.terms} className="hover:text-paper">
                Terms
              </Link>
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
