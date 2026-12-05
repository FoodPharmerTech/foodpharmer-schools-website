import Image from "next/image";
import { Container, DotGrid, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow, Script } from "@/components/brand/typography";
import { why } from "@/content/landing";
import kidsThumbsUp from "../../../public/images/kids-thumbs-up.jpg";
import revantWithStudents from "../../../public/images/revant-with-students.jpg";
import plantGift from "../../../public/images/plant-gift.jpg";

export function WhyProgramme() {
  return (
    <Section
      tone="dark"
      aria-labelledby="why-title"
      className="relative overflow-hidden"
    >
      <DotGrid />
      <Container className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="grid grid-cols-5 gap-3 sm:gap-4">
          <Image
            src={kidsThumbsUp}
            alt="A room full of smiling students giving a thumbs up with Revant"
            sizes="(min-width: 1024px) 30vw, 60vw"
            placeholder="blur"
            className="col-span-3 aspect-[6/5] h-full w-full border-4 border-white object-cover"
          />
          <Image
            src={revantWithStudents}
            alt="Revant with two students wearing Make India Healthy Again t-shirts"
            sizes="(min-width: 1024px) 20vw, 40vw"
            placeholder="blur"
            className="col-span-2 row-span-2 h-full w-full border-4 border-white object-cover"
          />
          <Image
            src={plantGift}
            alt="Students presenting Revant with a potted plant"
            sizes="(min-width: 1024px) 30vw, 60vw"
            placeholder="blur"
            className="col-span-3 aspect-[3/2] h-full w-full border-4 border-white object-cover"
          />
        </div>

        <div>
          <Eyebrow tone="dark">Why this programme</Eyebrow>
          <DisplayHeading
            id="why-title"
            tone="dark"
            className="mt-5"
            line1={
              <>
                Health in <span className="text-fp-yellow">Schools</span>
              </>
            }
          />
          <Script className="mt-1 text-[clamp(2rem,4vw,3rem)] text-fp-yellow">
            Pilot Programme
          </Script>
          <p className="mt-6 text-lg leading-relaxed text-white/80">
            {why.intro}
          </p>
          <ul className="mt-8 space-y-7">
            {why.points.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="mt-1.5 h-6 w-2 shrink-0 -skew-x-12 rounded-sm bg-fp-yellow"
                />
                <div>
                  <h3 className="text-xl font-bold text-fp-yellow sm:text-2xl">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-base leading-relaxed text-white/75 sm:text-lg">
                    {p.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
