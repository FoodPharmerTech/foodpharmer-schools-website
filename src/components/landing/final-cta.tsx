import { ButtonLink } from "@/components/brand/button";
import { Container } from "@/components/brand/layout";
import { site } from "@/config/site";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="bg-mustard">
      <Container className="grid gap-10 py-20 sm:py-24 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow">Label Padhega India</p>
          <h2
            id="cta-title"
            className="mt-5 font-display text-[clamp(2.4rem,5.5vw,4.6rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance"
          >
            Bring the class to your school.
          </h2>
          <p className="mt-5 max-w-lg text-lg">
            It&rsquo;s free and fits into two periods. Sign-up takes two
            minutes.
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
