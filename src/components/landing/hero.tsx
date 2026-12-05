import { Check } from "lucide-react";
import { ButtonLink } from "@/components/brand/button";
import { FloatingShapes } from "@/components/brand/food-shapes";
import { Container } from "@/components/brand/layout";
import { site } from "@/config/site";
import { hero } from "@/content/landing";
import { LabelScanner } from "./label-scanner";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b-[3px] border-ink bg-mustard paper-grain">
      <FloatingShapes />
      <Container className="relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-24">
        <div>
          <h1 className="text-[clamp(2.6rem,6.4vw,5rem)] leading-[0.98] font-black tracking-[-0.03em] text-balance font-display">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed sm:text-xl">
            {hero.body}
          </p>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
            {hero.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2 font-semibold">
                <span className="flex size-6 items-center justify-center rounded-full bg-ink text-mustard">
                  <Check aria-hidden className="size-4" strokeWidth={3} />
                </span>
                {fact}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <ButtonLink href={site.routes.signup} size="lg">
              Register your school
            </ButtonLink>
            <ButtonLink href="/#how-it-works" variant="paper" size="lg">
              See how it works
            </ButtonLink>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:rotate-[1.5deg]">
          <LabelScanner />
        </div>
      </Container>
    </section>
  );
}
