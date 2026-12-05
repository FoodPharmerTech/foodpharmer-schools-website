import { Container, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow } from "@/components/brand/typography";
import { steps } from "@/content/landing";

export function HowItWorks() {
  return (
    <Section
      tone="white"
      id="how-it-works"
      aria-labelledby="how-title"
      className="scroll-mt-20"
    >
      <Container>
        <Eyebrow>Five simple steps</Eyebrow>
        <DisplayHeading
          id="how-title"
          className="mt-5"
          line1="How it"
          line2="works"
        />

        <ol className="relative mt-12 grid gap-8 lg:grid-cols-5 lg:gap-6">
          {/* connecting line (desktop: horizontal, mobile: vertical) */}
          <span
            aria-hidden
            className="absolute top-7 bottom-7 left-7 w-0.5 bg-fp-line lg:top-7 lg:right-[10%] lg:bottom-auto lg:left-[10%] lg:h-0.5 lg:w-auto"
          />
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="relative flex gap-5 lg:flex-col lg:gap-0"
            >
              <span className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-white bg-fp-black font-display text-2xl text-fp-yellow lg:mx-auto">
                {i + 1}
              </span>
              <div className="pt-1 lg:mt-5 lg:pt-0 lg:text-center">
                <h3 className="text-lg font-bold text-fp-black">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-fp-ink-500">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
