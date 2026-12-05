import { ArrowRight, Clock } from "lucide-react";
import { ButtonLink } from "@/components/brand/button";
import { Container, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow } from "@/components/brand/typography";
import { site } from "@/config/site";
import { recipeTeasers } from "@/content/landing";

export function RecipesTeaser() {
  return (
    <Section
      tone="white"
      id="recipes"
      aria-labelledby="recipes-title"
      className="scroll-mt-20"
    >
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>For parents and kids</Eyebrow>
            <DisplayHeading
              id="recipes-title"
              className="mt-5"
              line1="Healthy tiffin"
              line2="recipes"
            />
            <p className="mt-5 max-w-xl text-lg leading-relaxed">
              Simple, label-smart lunchbox ideas that kids enjoy and parents can
              make on a busy morning.
            </p>
          </div>
          <ButtonLink
            href={site.routes.recipes}
            variant="dark"
            className="self-start sm:self-auto"
          >
            See all recipes
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recipeTeasers.map((r) => (
            <li
              key={r.title}
              className="flex flex-col overflow-hidden rounded-xl border border-b-4 border-fp-line border-b-fp-yellow bg-fp-cream"
            >
              {/* Photo placeholder until real recipe photos arrive (PRD Q4). */}
              <div
                aria-hidden
                className="flex aspect-[4/3] items-center justify-center bg-[repeating-linear-gradient(45deg,var(--color-fp-cream),var(--color-fp-cream)_14px,var(--color-fp-white)_14px,var(--color-fp-white)_28px)]"
              >
                <span className="font-script text-3xl text-fp-ink-500">
                  photo coming soon
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-fp-ink-500">
                  <span className="rounded-full bg-fp-black px-2.5 py-0.5 text-white">
                    {r.tag}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-4" aria-hidden />
                    {r.time}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold text-fp-black">
                  {r.title}
                </h3>
                <p className="mt-1 text-[15px] text-fp-ink-500">{r.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
