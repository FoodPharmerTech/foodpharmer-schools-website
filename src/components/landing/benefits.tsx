import Image from "next/image";
import { Award, Clapperboard, Flag, Heart, Landmark } from "lucide-react";
import { OctagonShape } from "@/components/brand/food-shapes";
import { Container, Heading, Section } from "@/components/brand/layout";
import { benefits } from "@/content/landing";
import labelPadhegaKids from "../../../public/images/label-padhega-kids.jpg";

const icons = [Award, Heart, Clapperboard, Flag, Landmark];

export function Benefits() {
  return (
    <Section aria-labelledby="benefits-title">
      <Container className="grid items-start gap-14 lg:grid-cols-[1fr_0.85fr] lg:gap-20">
        <div>
          <Heading id="benefits-title">What your school gets</Heading>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {benefits.map((b, i) => {
              const Icon = icons[i];
              return (
                <li
                  key={b.title}
                  className={i === 0 ? "sm:col-span-2" : undefined}
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl border-2 border-ink bg-mustard">
                    <Icon aria-hidden className="size-6" strokeWidth={2.25} />
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold font-display">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 max-w-md text-lg text-ink-soft">
                    {b.body}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative lg:sticky lg:top-28">
          <Image
            src={labelPadhegaKids}
            alt="A group of school children wearing Label Padhega India t-shirts"
            sizes="(min-width: 1024px) 40vw, 90vw"
            placeholder="blur"
            className="aspect-[4/3] w-full rotate-2 rounded-sticker-lg border-[3px] border-ink object-cover shadow-sticker-lg"
          />
          <OctagonShape className="absolute -bottom-6 -left-5 size-14 -rotate-12" />
        </div>
      </Container>
    </Section>
  );
}
