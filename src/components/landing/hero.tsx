import Image from "next/image";
import { ButtonLink } from "@/components/brand/button";
import { Container, Eyebrow } from "@/components/brand/layout";
import { site } from "@/config/site";
import { hero } from "@/content/landing";
import kidsThumbsUp from "../../../public/images/kids-thumbs-up.jpg";
import { LabelScanner } from "./label-scanner";
import { MiniLabel } from "./mini-label";

export function Hero() {
  return (
    <section className="relative overflow-x-clip border-b border-line">
      <Container className="grid gap-14 pt-6 pb-16 sm:pt-12 lg:grid-cols-12 lg:gap-12 lg:pt-20 lg:pb-24">
        {/* On mobile the photo leads; on desktop the words do. */}
        <div className="relative lg:order-2 lg:col-span-6 lg:col-start-7">
          <div className="relative aspect-[16/11] overflow-hidden rounded-photo sm:aspect-[4/3] lg:aspect-[5/6]">
            <Image
              src={kidsThumbsUp}
              alt="Revant Himatsingka with a hall full of school students giving a thumbs up"
              fill
              preload
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <p className="mt-3 hidden eyebrow text-ink-muted sm:block lg:text-right">
            A Label Padhega India session in a school hall
          </p>
          <LabelScanner className="absolute -bottom-10 -left-8 hidden w-[20rem] lg:block xl:-left-16 xl:w-[23rem]" />
          {/* Phones and tablets: a small, still label over the photo's corner. */}
          <MiniLabel className="absolute right-3 -bottom-8 w-[10.5rem] rotate-2 sm:w-[12rem] lg:hidden" />
        </div>

        <div className="flex flex-col justify-center lg:order-1 lg:col-span-6 lg:pr-6">
          <Eyebrow className="text-ink-muted">{hero.eyebrow}</Eyebrow>
          <h1 className="isolate mt-6 font-display text-[clamp(2.75rem,6.2vw,5.4rem)] leading-[1.06] font-medium tracking-[-0.025em] text-balance">
            Every child can learn to{" "}
            <em className="relative whitespace-nowrap">
              read a food label
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-[0.06em] -z-10 h-[0.22em] bg-mustard"
              />
            </em>
            .
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
            {hero.body}
          </p>

          <div
            id="hero-cta"
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <ButtonLink href={site.routes.signup} variant="mustard" size="lg">
              Register your school
            </ButtonLink>
            <ButtonLink href="/#the-class" variant="outline" size="lg">
              See what&rsquo;s in the class
            </ButtonLink>
          </div>

          <ul className="mt-12 grid grid-cols-3 border-t border-line">
            {hero.facts.map((fact, i) => (
              <li
                key={fact}
                className={
                  i === 0 ? "pt-4 pr-3" : "border-l border-line px-3 pt-4"
                }
              >
                <span className="block eyebrow text-mustard-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="mt-1.5 block text-[15px] leading-snug font-semibold">
                  {fact}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
