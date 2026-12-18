import { ButtonLink } from "@/components/brand/button";
import { Container, Section, SectionIntro } from "@/components/brand/layout";
import { site } from "@/config/site";
import { steps } from "@/content/landing";

/** The PRD's school journey, in the same order as the dashboard tracker. */
export function HowItWorks() {
  return (
    <Section tone="cream" id="how-it-works" aria-labelledby="how-title">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            number="03"
            label="How it works"
            title="From sign-up to certificates, in five steps"
            titleId="how-title"
          >
            Everything happens in one place. No back-and-forth emails.
          </SectionIntro>
          <ButtonLink
            href={site.routes.signup}
            variant="ink"
            size="lg"
            className="self-start lg:self-auto"
          >
            Start step one
          </ButtonLink>
        </div>

        {/* Phones and tablets: five cards side by side that swipe sideways. */}
        <ol className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:mt-16 lg:grid lg:grid-cols-5 lg:gap-px lg:overflow-visible lg:bg-line lg:px-0 lg:pb-0">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="group relative w-[62%] shrink-0 reveal snap-start rounded-card border border-line bg-paper p-5 sm:w-[40%] lg:w-auto lg:rounded-none lg:border-0 lg:bg-cream lg:px-6 lg:py-10 lg:first:pl-0"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-mustard transition-transform duration-500 group-hover:scale-x-100"
              />
              <span className="font-display text-4xl text-ink/20 transition-colors duration-300 group-hover:text-mustard-ink lg:text-5xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-lg font-semibold lg:mt-6 lg:text-xl">
                {step.title}
              </h3>
              <p className="mt-2 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
        <p aria-hidden className="mt-2 eyebrow text-ink-muted lg:hidden">
          Swipe to see all five →
        </p>
      </Container>
    </Section>
  );
}
