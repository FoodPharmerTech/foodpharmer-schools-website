import { Clock } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/brand/button";
import { Container, Heading, Section } from "@/components/brand/layout";
import { TiffinArt } from "@/components/brand/tiffin-art";
import { site } from "@/config/site";
import { recipeTeasers } from "@/content/landing";

const foodColours = [
  "var(--color-daily)",
  "var(--color-sometimes)",
  "var(--color-mustard)",
];

export function RecipesTeaser() {
  return (
    <Section tone="wash" id="recipes" aria-labelledby="recipes-title">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Heading id="recipes-title">Healthy tiffin ideas</Heading>
            <p className="mt-4 max-w-xl text-lg text-ink-soft">
              Quick lunchbox recipes kids enjoy. Free for parents and teachers.
            </p>
          </div>
          <ButtonLink
            href={site.routes.recipes}
            variant="paper"
            className="self-start sm:self-auto"
          >
            See all recipes
          </ButtonLink>
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recipeTeasers.map((r, i) => (
            <li key={r.title}>
              <Link
                href={site.routes.recipes}
                className="group flex sticker-press overflow-hidden rounded-sticker-lg border-[3px] border-ink bg-paper shadow-sticker focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink sm:block"
              >
                <div className="w-32 shrink-0 border-r-[3px] border-ink bg-mustard px-3 pt-4 pb-1 sm:w-auto sm:border-r-0 sm:border-b-[3px] sm:px-10 sm:pt-6 sm:pb-2">
                  <TiffinArt
                    food={foodColours[i % foodColours.length]}
                    className="transition-transform duration-300 motion-safe:group-hover:-translate-y-1"
                  />
                </div>
                <div className="flex flex-col justify-center p-4 sm:p-5">
                  <h3 className="text-lg font-extrabold font-display sm:text-xl">
                    {r.title}
                  </h3>
                  <p className="mt-2 flex items-center gap-1.5 text-ink-soft">
                    <Clock aria-hidden className="size-4" />
                    {r.time}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
