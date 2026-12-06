import { ArrowLeft, Clock, Leaf, Users } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@/components/brand/layout";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import {
  dietLabels,
  getRecipe,
  mealLabels,
  recipePhoto,
  recipes,
} from "@/content/recipes";

export function generateStaticParams() {
  return recipes.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/recipes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getRecipe(slug);
  return recipe
    ? { title: recipe.title, description: recipe.summary }
    : { title: "Recipe not found" };
}

export default function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  // Read the slug inside Suspense so every recipe link shares one prefetched
  // shell (Partial Prefetching); the recipe itself streams in.
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Suspense fallback={<div className="min-h-screen" />}>
          <RecipeDetail params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function RecipeDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = getRecipe(slug);
  if (!recipe) notFound();

  const more = recipes.filter((r) => r.slug !== recipe.slug).slice(0, 3);

  return (
    <>
      <Container className="pt-10 sm:pt-14">
        <Link
          href="/recipes"
          className="inline-flex items-center gap-2 eyebrow text-ink-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          All recipes
        </Link>
      </Container>

      <Container className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-photo bg-cream">
          <Image
            src={recipePhoto(recipe.photo)}
            alt={recipe.photoAlt}
            fill
            preload
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <Eyebrow>{mealLabels[recipe.meal]}</Eyebrow>
          <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance">
            {recipe.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            {recipe.summary}
          </p>
          <dl className="mt-8 grid grid-cols-3 border-y border-line">
            <div className="py-4 pr-4">
              <dt className="flex items-center gap-1.5 eyebrow text-ink-muted">
                <Clock aria-hidden className="size-3.5" /> Time
              </dt>
              <dd className="mt-1.5 font-display text-2xl">
                {recipe.minutes} min
              </dd>
            </div>
            <div className="border-l border-line px-4 py-4">
              <dt className="flex items-center gap-1.5 eyebrow text-ink-muted">
                <Users aria-hidden className="size-3.5" /> Serves
              </dt>
              <dd className="mt-1.5 font-display text-2xl">{recipe.serves}</dd>
            </div>
            <div className="border-l border-line py-4 pl-4">
              <dt className="flex items-center gap-1.5 eyebrow text-ink-muted">
                <Leaf aria-hidden className="size-3.5" /> Diet
              </dt>
              <dd className="mt-1.5 text-[15px] leading-snug font-semibold">
                {recipe.diet.map((d) => dietLabels[d]).join(", ")}
              </dd>
            </div>
          </dl>
        </div>
      </Container>

      <Container className="mt-16 grid gap-14 pb-24 sm:mt-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <section aria-labelledby="ingredients">
            <h2 id="ingredients" className="border-b-4 border-ink pb-3 eyebrow">
              Ingredients
            </h2>
            <ul className="divide-y divide-line">
              {recipe.ingredients.map((item) => (
                <li key={item} className="py-3 text-[17px]">
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Health tip, styled as a line on a nutrition label. */}
          <section aria-labelledby="tip" className="border-2 border-ink p-5">
            <h2 id="tip" className="border-b border-ink pb-2 eyebrow">
              Label-smart tip
            </h2>
            <p className="mt-3 text-[17px] leading-relaxed">{recipe.tip}</p>
            <div className="mt-4 bg-mustard-wash p-3 text-[15px]">
              <span className="block eyebrow text-mustard-ink">Swap</span>
              <span className="mt-1 block">
                <s className="text-ink-muted">{recipe.swap.from}</s>{" "}
                <span aria-hidden>→</span> <strong>{recipe.swap.to}</strong>
              </span>
            </div>
          </section>
        </aside>

        <section aria-labelledby="method">
          <h2 id="method" className="border-b-4 border-ink pb-3 eyebrow">
            Method
          </h2>
          <ol className="divide-y divide-line">
            {recipe.steps.map((step, i) => (
              <li key={step} className="grid grid-cols-[3rem_1fr] py-6">
                <span className="font-display text-3xl text-mustard-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="pt-1 text-lg leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      <section
        aria-labelledby="more"
        className="border-t border-line bg-cream py-20"
      >
        <Container>
          <h2 id="more" className="font-display text-3xl font-medium">
            More tiffin ideas
          </h2>
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((r) => (
              <li key={r.slug}>
                <RecipeCard recipe={r} />
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
