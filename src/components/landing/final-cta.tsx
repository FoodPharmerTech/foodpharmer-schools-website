import { ButtonLink } from "@/components/brand/button";
import { FloatingShapes } from "@/components/brand/food-shapes";
import { Container } from "@/components/brand/layout";
import { site } from "@/config/site";

export function FinalCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative overflow-hidden border-y-[3px] border-ink bg-mustard paper-grain py-20 sm:py-28"
    >
      <FloatingShapes layout="corners" />
      <Container className="relative text-center">
        <h2
          id="cta-title"
          className="mx-auto max-w-3xl text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[1] font-black tracking-[-0.03em] text-balance font-display"
        >
          Bring the class to your school
        </h2>
        <p className="mx-auto mt-5 max-w-md text-lg sm:text-xl">
          It&rsquo;s free and takes one hour. Sign up in two minutes.
        </p>
        <ButtonLink href={site.routes.signup} size="lg" className="mt-9">
          Register your school
        </ButtonLink>
      </Container>
    </section>
  );
}
