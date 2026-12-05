import { ButtonLink } from "@/components/brand/button";
import { Container, Heading, Section } from "@/components/brand/layout";
import { site } from "@/config/site";
import { steps } from "@/content/landing";

export function HowItWorks() {
  return (
    <Section id="how-it-works" aria-labelledby="how-title">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Heading id="how-title">How it works</Heading>
          <ButtonLink
            href={site.routes.signup}
            variant="mustard"
            className="self-start sm:self-auto"
          >
            Start with step 1
          </ButtonLink>
        </div>

        <ol className="mt-12 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              {/* track connecting the steps on wide screens */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-7 left-14 hidden h-[3px] w-[calc(100%-2.25rem)] bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_10px,transparent_10px_18px)] lg:block"
                />
              )}
              <span className="relative flex size-14 items-center justify-center rounded-full border-[3px] border-ink bg-mustard text-2xl font-black font-display shadow-sticker-sm">
                {i + 1}
              </span>
              <h3 className="mt-4 text-xl font-extrabold font-display">
                {step.title}
              </h3>
              <p className="mt-1.5 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
