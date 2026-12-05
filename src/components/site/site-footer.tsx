import Link from "next/link";
import { Container } from "@/components/brand/layout";
import { navLinks, site } from "@/config/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper/70">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Logo tone="paper" />
          <p className="mt-5 max-w-xs">
            Teaching every child to read a food label. Part of Label Padhega
            India.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-semibold text-paper">Explore</h2>
          <ul className="mt-4 space-y-2.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-mustard">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="https://foodpharmer.health"
                target="_blank"
                rel="noreferrer"
                className="hover:text-mustard"
              >
                Better for You product picks
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-semibold text-paper">Get in touch</h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              {site.contactEmail ? (
                <a
                  href={`mailto:${site.contactEmail}`}
                  className="hover:text-mustard"
                >
                  {site.contactEmail}
                </a>
              ) : (
                <span className="text-paper/40">Contact email coming soon</span>
              )}
            </li>
            <li>
              <Link href={site.routes.login} className="hover:text-mustard">
                Log in
              </Link>
            </li>
            <li>
              <Link href={site.routes.signup} className="hover:text-mustard">
                Register your school
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-paper/15">
        <Container className="flex flex-col gap-3 py-6 text-sm text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© Food Pharmer. Free for schools, always.</p>
          <ul className="flex gap-6">
            <li>
              <Link href={site.routes.privacy} className="hover:text-paper">
                Privacy policy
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
