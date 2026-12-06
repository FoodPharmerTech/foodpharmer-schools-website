import { ButtonLink } from "@/components/brand/button";
import { Container, Section, SectionIntro } from "@/components/brand/layout";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { site } from "@/config/site";
import { recipes } from "@/content/recipes";

const featured = ["vegetable-poha", "moong-dal-dosa", "chana-chaat"];

export function RecipesTeaser() {
  const picks = featured
    .map((slug) => recipes.find((r) => r.slug === slug))
    .filter((r) => r !== undefined);

  return (
    <Section tone="cream" id="recipes" aria-labelledby="recipes-title">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            number="05"
            label="For parents"
            title="Healthy tiffins kids actually finish"
            titleId="recipes-title"
          >
            Quick Indian lunchbox recipes, each with a label-smart tip. Free for
            parents and teachers.
          </SectionIntro>
          <ButtonLink
            href={site.routes.recipes}
            variant="outline"
            size="lg"
            className="self-start lg:self-auto"
          >
            See all {recipes.length} recipes →
          </ButtonLink>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((r, i) => (
            <li key={r.slug} className={i === 2 ? "sm:hidden lg:block" : ""}>
              <RecipeCard recipe={r} />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
