import Image from "next/image";
import { Container, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow } from "@/components/brand/typography";
import { benefits } from "@/content/landing";
import labelPadhegaKids from "../../../public/images/label-padhega-kids.jpg";

export function Benefits() {
  return (
    <Section aria-labelledby="benefits-title">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>What your school gets</Eyebrow>
          <DisplayHeading
            id="benefits-title"
            className="mt-5"
            line1="Benefits of"
            line2="signing up"
          />
          <Image
            src={labelPadhegaKids}
            alt="A group of school children wearing Label Padhega India t-shirts"
            sizes="(min-width: 1024px) 40vw, 90vw"
            placeholder="blur"
            className="mt-10 aspect-[4/3] w-full rounded-2xl border-[3px] border-fp-yellow object-cover"
          />
        </div>

        <ol className="divide-y divide-fp-line border-fp-yellow lg:border-l-4 lg:pl-10">
          {benefits.map((b, i) => (
            <li key={b.title} className="flex gap-6 py-7 first:pt-0 last:pb-0">
              <span className="w-8 shrink-0 font-display text-5xl leading-none text-fp-yellow-600">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold text-fp-black sm:text-2xl">
                  {b.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed sm:text-lg">
                  {b.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
