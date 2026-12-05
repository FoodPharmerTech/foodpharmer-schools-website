import Image from "next/image";
import { StatRow } from "@/components/brand/cards";
import { Container, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow } from "@/components/brand/typography";
import { about } from "@/content/landing";
import revantTeaching from "../../../public/images/revant-teaching.jpg";

export function AboutRevant() {
  return (
    <Section id="about" aria-labelledby="about-title" className="scroll-mt-20">
      <Container className="grid items-center gap-12 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <Image
            src={revantTeaching}
            alt="Revant Himatsingka teaching on stage in a Label Padhega India t-shirt"
            sizes="(min-width: 1024px) 40vw, 90vw"
            placeholder="blur"
            className="aspect-[4/5] w-full rounded-2xl border-[3px] border-fp-yellow object-cover object-top"
          />
          <p className="absolute -bottom-4 left-6 rounded-lg bg-fp-yellow px-4 py-2 text-lg font-bold text-fp-black shadow-sm">
            Revant Himatsingka
          </p>
        </div>

        <div>
          <Eyebrow>Who teaches the class</Eyebrow>
          <DisplayHeading
            id="about-title"
            className="mt-5"
            line1="The Label Man"
            line2="of India"
          />
          <ul className="mt-8 space-y-4">
            {about.bullets.map((b) => (
              <li
                key={b}
                className="flex gap-3 text-lg leading-snug text-fp-ink-700"
              >
                <span
                  aria-hidden
                  className="mt-2 size-2.5 shrink-0 rounded-full bg-fp-yellow"
                />
                {b}
              </li>
            ))}
          </ul>
          <StatRow stats={about.stats} className="mt-10" />
        </div>
      </Container>
    </Section>
  );
}
