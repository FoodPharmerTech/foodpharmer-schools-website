import { ButtonLink } from "@/components/brand/button";
import { Container } from "@/components/brand/layout";
import { site } from "@/config/site";

export function FinalCta() {
  return (
    <section id="register" aria-labelledby="cta-title" className="bg-mustard">
      <Container className="grid gap-7 py-12 sm:py-16 lg:grid-cols-12 lg:items-end lg:gap-10 lg:py-24">
        <div className="lg:col-span-8">
          <p className="eyebrow">Label Padhega India</p>
          <h2
            id="cta-title"
            className="mt-3 font-display text-[clamp(2.4rem,5.5vw,4.6rem)] leading-[1.05] font-medium tracking-[-0.02em] text-balance [word-spacing:-0.03em] lg:mt-5 lg:leading-[1.1] lg:[word-spacing:normal]"
          >
            Do you share our vision of a healthier India?
          </h2>
          <p className="mt-3 max-w-lg text-lg leading-snug lg:mt-5 lg:leading-relaxed">
            Help your students see past the packet. It fits into two periods.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
          <ButtonLink href={site.routes.signup} variant="ink" size="lg">
            Register your school
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
