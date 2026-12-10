import { Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/brand/layout";
import { Logo } from "@/components/site/logo";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

/**
 * Quiet frame for sign-up, login and the dashboard: logo, one link, and the
 * form. No site navigation, so people finish what they started.
 */
export function AccountShell({
  aside = "login",
  width = "narrow",
  children,
}: {
  /** The link on the right of the header. */
  aside?: "login" | "signup" | "none";
  width?: "narrow" | "wide";
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="border-b border-line bg-paper">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Logo />
          {aside === "login" && (
            <p className="text-sm text-ink-soft">
              <span className="hidden sm:inline">Already signed up? </span>
              <Link
                href={site.routes.login}
                className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              >
                Log in
              </Link>
            </p>
          )}
          {aside === "signup" && (
            <p className="text-sm text-ink-soft">
              <span className="hidden sm:inline">New here? </span>
              <Link
                href={site.routes.signup}
                className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              >
                Register your school
              </Link>
            </p>
          )}
        </Container>
      </header>

      <main id="main" className="flex-1 py-10 sm:py-14">
        <Container
          className={cn(width === "narrow" ? "max-w-xl" : "max-w-3xl")}
        >
          {children}
        </Container>
      </main>

      <footer className="border-t border-line py-6 text-center text-sm text-ink-muted">
        <Container>
          Need help? Email{" "}
          <a
            href={`mailto:${site.contactEmail}`}
            className="text-ink underline decoration-ink/30 underline-offset-4"
          >
            {site.contactEmail}
          </a>{" "}
          or call{" "}
          <a
            href={`tel:${site.contactPhone?.replace(/\s/g, "")}`}
            className="whitespace-nowrap text-ink underline decoration-ink/30 underline-offset-4"
          >
            {site.contactPhone}
          </a>
        </Container>
      </footer>
    </div>
  );
}

const steps = ["Your details", "Your school"] as const;

/** "Step 1 of 2 · Your details" tracker shown at the top of sign-up. */
export function StepTracker({ current }: { current: 1 | 2 }) {
  return (
    <ol className="mb-8 flex items-center gap-3" aria-label="Sign-up progress">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-3">
            <span
              className={cn(
                "inline-flex size-7 shrink-0 items-center justify-center rounded-full font-sans text-xs tabular-nums",
                done && "bg-ink text-paper",
                active && "bg-mustard text-ink",
                !done && !active && "border border-ink/25 text-ink-muted",
              )}
              aria-hidden
            >
              {done ? <Check className="size-4" /> : n}
            </span>
            <span
              className={cn(
                "text-sm",
                active ? "font-semibold text-ink" : "text-ink-muted",
              )}
              aria-current={active ? "step" : undefined}
            >
              <span className="sr-only">
                Step {n} of {steps.length}:{" "}
              </span>
              {label}
            </span>
            {n < steps.length && (
              <span aria-hidden className="h-px flex-1 bg-ink/15" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Page title block for account pages. */
export function AccountHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8">
      {eyebrow && <p className="mb-3 eyebrow text-mustard-ink">{eyebrow}</p>}
      <h1 className="font-display text-[clamp(1.9rem,5vw,2.6rem)] leading-[1.12] font-medium tracking-[-0.015em] text-balance">
        {title}
      </h1>
      {children && (
        <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
          {children}
        </p>
      )}
    </div>
  );
}

/** White card that holds a form. */
export function FormCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-line bg-paper p-5 shadow-[0_1px_2px_rgb(17_17_16/0.04)] sm:p-8",
        className,
      )}
    >
      {children}
    </div>
  );
}
