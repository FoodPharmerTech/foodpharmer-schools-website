import Image from "next/image";
import { LeafShape } from "@/components/brand/food-shapes";
import {
  Container,
  HandNote,
  Heading,
  Section,
} from "@/components/brand/layout";
import { revant } from "@/content/landing";
import revantTeaching from "../../../public/images/revant-teaching.jpg";

export function MeetRevant() {
  return (
    <Section
      id="about"
      aria-labelledby="about-title"
      className="overflow-x-clip"
    >
      <Container className="grid items-center gap-14 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <Image
            src={revantTeaching}
            alt="Revant Himatsingka teaching on stage in a Label Padhega India t-shirt"
            sizes="(min-width: 1024px) 38vw, 90vw"
            placeholder="blur"
            className="aspect-[4/5] w-full -rotate-2 rounded-sticker-lg border-[3px] border-ink object-cover object-top shadow-sticker-lg"
          />
          <LeafShape className="absolute -top-6 -right-5 size-16 rotate-12" />
          <HandNote className="absolute -bottom-5 left-6 rotate-[-4deg] rounded-xl border-2 border-ink bg-paper px-4 py-1.5 text-2xl shadow-sticker-sm">
            Label Padhega India!
          </HandNote>
        </div>

        <div>
          <p className="text-lg font-semibold text-ink-soft">
            Meet your teacher
          </p>
          <Heading id="about-title" className="mt-3">
            Revant Himatsingka, the Label Man of India
          </Heading>
          <ul className="mt-8 space-y-4">
            {revant.facts.map((fact) => (
              <li
                key={fact}
                className="flex gap-4 text-lg leading-snug text-ink-soft"
              >
                <span
                  aria-hidden
                  className="mt-1.5 size-3.5 shrink-0 rounded-[4px] border-2 border-ink bg-mustard"
                />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
