import { QrCode } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/brand/button";
import {
  Container,
  Eyebrow,
  Section,
  SectionIntro,
} from "@/components/brand/layout";
import { FoodCodeGame } from "@/components/parents/food-code-game";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { site } from "@/config/site";
import { theClass } from "@/content/landing";
import { recipes } from "@/content/recipes";
import labelPadhegaKids from "../../../public/images/label-padhega-kids.jpg";

export const metadata: Metadata = {
  title: "For parents",
  description:
    "What your child learns in the Label Padhega India class, a quick food-code game to try together, and healthy Indian tiffin recipes.",
};

const codeDot = {
  regular: "bg-regular",
  limited: "bg-limited",
} as const;

export default function ParentsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {/* Intro */}
        <section className="border-b border-line">
          <Container className="grid gap-12 py-16 sm:py-24 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <Eyebrow className="text-ink-muted">For parents</Eyebrow>
              <h1 className="mt-6 font-display text-[clamp(2.6rem,5.6vw,4.8rem)] leading-[1.1] font-medium tracking-[-0.02em] text-balance">
                Keep the lesson going{" "}
                <em className="text-mustard-ink">at home</em>.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
                In class, your child learns to read a food label and spot the
                tricks on a packet. Here&rsquo;s how to practise together, and
                what to pack in their tiffin.
              </p>
              <p className="mt-8 flex max-w-xl gap-3 border-l-2 border-mustard pl-4 text-ink-soft">
                <QrCode aria-hidden className="mt-0.5 size-5 shrink-0" />
                Got a QR code from your child&rsquo;s school? Scan it with your
                phone camera to watch the class video, any time.
              </p>
            </div>
            <figure className="lg:col-span-5 lg:col-start-8">
              <div className="relative aspect-[4/3] overflow-hidden rounded-photo">
                <Image
                  src={labelPadhegaKids}
                  alt="School children wearing Label Padhega India t-shirts"
                  fill
                  preload
                  placeholder="blur"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 eyebrow text-ink-muted">
                Students after a Label Padhega India session
              </figcaption>
            </figure>
          </Container>
        </section>

        {/* The food code game */}
        <Section aria-labelledby="game-title">
          <Container className="grid gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <SectionIntro
                number="01"
                label="Try it together"
                title="Regularly or in limit?"
                titleId="game-title"
              >
                In class, your child learns a simple food code: some foods are
                fine to eat regularly, and some are best kept in limit. Go
                through eight everyday foods together, decide which is which,
                and see who scores higher.
              </SectionIntro>
              <ul className="mt-10 divide-y divide-line border-t-2 border-ink">
                {theClass.foodCode.map((c) => (
                  <li key={c.kind} className="flex items-baseline gap-4 py-4">
                    <span
                      aria-hidden
                      className={`size-3 shrink-0 rounded-full ${codeDot[c.kind]}`}
                    />
                    <span>
                      <strong>{c.title}.</strong>{" "}
                      <span className="text-ink-soft">{c.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <FoodCodeGame />
            </div>
          </Container>
        </Section>

        {/* Recipes */}
        <Section tone="cream" aria-labelledby="recipes-title">
          <Container>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <SectionIntro
                number="02"
                label="Healthy tiffins"
                title="Tiffins kids actually finish"
                titleId="recipes-title"
              >
                Quick Indian lunchbox recipes, each with a label-smart tip and
                an easy swap for a packaged snack.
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
              {recipes.slice(0, 6).map((r) => (
                <li key={r.slug}>
                  <RecipeCard recipe={r} />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
