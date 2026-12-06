import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/brand/layout";
import { RecipeBrowser } from "@/components/recipes/recipe-browser";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { recipes } from "@/content/recipes";

export const metadata: Metadata = {
  title: "Healthy tiffin recipes",
  description:
    "Quick, label-smart Indian tiffin recipes for school lunchboxes. Free for parents and teachers.",
};

export default function RecipesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Container className="pt-16 pb-10 sm:pt-24">
          <Eyebrow>Healthy tiffin · {recipes.length} recipes</Eyebrow>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.6rem,6vw,5rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance">
            Tiffins kids finish,{" "}
            <em className="text-mustard-ink">with nothing to hide</em> on the
            label.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Simple Indian recipes for the school lunchbox. Most take under 30
            minutes. Each one comes with a label-smart tip and an easy swap for
            a packaged snack.
          </p>
        </Container>
        <Container className="pb-24 sm:pb-32">
          <RecipeBrowser />
          <p className="mt-16 text-sm text-ink-muted">
            Photos from{" "}
            <a
              href="https://unsplash.com"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              Unsplash
            </a>
            , free to use. Recipes are for general guidance. Check for allergies
            before packing.
          </p>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
