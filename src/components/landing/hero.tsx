import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/brand/button";
import { Chip } from "@/components/brand/cards";
import { Container, DotGrid } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow, Script } from "@/components/brand/typography";
import { site } from "@/config/site";
import { hero } from "@/content/landing";
import heroCollage from "../../../public/images/hero-collage.jpg";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-fp-black">
      <DotGrid />
      <Container className="relative grid items-end gap-10 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pt-10">
        <div className="pb-4 lg:self-center lg:pb-24">
          <Eyebrow tone="dark">{hero.eyebrow}</Eyebrow>
          <DisplayHeading
            as="h1"
            size="xl"
            tone="dark"
            className="mt-6"
            line1="Food Pharmer"
            line2="Health in Schools"
          />
          <Script className="mt-1 ml-1 text-[clamp(2.25rem,5vw,3.75rem)] text-white">
            Pilot Programme
          </Script>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">
            A class by{" "}
            <strong className="text-white">Revant Himatsingka</strong>, The
            Label Man of India, {hero.pitch}
          </p>
          <ul className="mt-7 flex flex-wrap gap-2.5">
            {hero.chips.map((chip, i) => (
              <li key={chip}>
                <Chip highlight={i === 0}>{chip}</Chip>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={site.routes.signup} size="lg">
              Register your school
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/#how-it-works" variant="outline-dark" size="lg">
              See how it works
            </ButtonLink>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <Image
            src={heroCollage}
            alt="Revant Himatsingka in a Food Pharmer t-shirt, with photos of students in a Label Detectives class and a school Sugar Board, and a nutrition label highlighting 32 g of sugar"
            sizes="(min-width: 1024px) 50vw, 90vw"
            placeholder="blur"
            preload
            className="h-auto w-full"
          />
        </div>
      </Container>
    </section>
  );
}
