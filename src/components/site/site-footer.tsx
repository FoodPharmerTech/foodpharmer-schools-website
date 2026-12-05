import Link from "next/link";
import { Container } from "@/components/brand/layout";
import { navLinks, site } from "@/config/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-fp-black text-white/70">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed">
            A free pilot programme that teaches every child to read a food
            label. Part of the Label Padhega India movement.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-[0.12em] text-white uppercase">
            Explore
          </h2>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-[0.12em] text-white uppercase">
            Contact
          </h2>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            <li>
              {site.contactEmail ? (
                <a
                  href={`mailto:${site.contactEmail}`}
                  className="hover:text-white"
                >
                  {site.contactEmail}
                </a>
              ) : (
                <span className="text-white/40">Contact email coming soon</span>
              )}
            </li>
            <li>
              <Link href={site.routes.login} className="hover:text-white">
                Log in
              </Link>
            </li>
            <li>
              <Link href={site.routes.signup} className="hover:text-white">
                Register your school
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© Food Pharmer. Free for schools, always.</p>
          <ul className="flex gap-6">
            <li>
              <Link href={site.routes.privacy} className="hover:text-white">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href={site.routes.terms} className="hover:text-white">
                Terms
              </Link>
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
