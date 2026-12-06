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

        <ol className="mt-16 grid gap-px bg-line lg:grid-cols-5">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="group relative reveal bg-cream py-8 lg:px-6 lg:py-10 lg:first:pl-0"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-mustard transition-transform duration-500 group-hover:scale-x-100"
              />
              <span className="font-display text-5xl text-ink/20 transition-colors duration-300 group-hover:text-mustard-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
