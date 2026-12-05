import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/brand/button";
import { Container, Section } from "@/components/brand/layout";
import { site } from "@/config/site";

export function FinalCta() {
  return (
    <Section
      tone="yellow"
      aria-labelledby="cta-title"
      className="py-16 sm:py-20 lg:py-20"
    >
      <Container className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="cta-title"
            className="font-display text-[clamp(2.25rem,5.5vw,4rem)] leading-[0.95] text-fp-black uppercase"
          >
            Bring Label Padhega India
            <span className="block">to your school</span>
          </h2>
          <p className="mt-4 max-w-xl text-lg text-fp-black/80">
            Free for schools. One hour. A skill every child keeps for life.
          </p>
        </div>
        <ButtonLink
          href={site.routes.signup}
          variant="dark"
          size="lg"
          className="shrink-0"
        >
          Register your school
          <ArrowRight className="size-5" aria-hidden />
        </ButtonLink>
      </Container>
    </Section>
  );
}
