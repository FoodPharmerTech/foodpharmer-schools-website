import { Check } from "lucide-react";
import Image from "next/image";
import { Container, Section, SectionIntro } from "@/components/brand/layout";
import { PointingKid } from "@/components/landing/pointing-kid";
import { benefits, promises } from "@/content/landing";
import studentsCheering from "../../../public/images/students-cheering.jpg";

/** What schools get, and the promises we make in return. */
export function Benefits() {
  return (
    <Section
      aria-labelledby="benefits-title"
      className="pb-12 sm:pb-16 lg:pb-16"
    >
      <Container className="grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <SectionIntro
            number="04"
            label="For your school"
            title="Beyond the classroom"
            titleId="benefits-title"
          />
          <ol className="mt-12 border-t-2 border-ink">
            {benefits.map((b, i) => (
              <li
                key={b.title}
                className="grid reveal grid-cols-[3rem_1fr] border-b border-line py-6"
              >
                <span className="font-display text-2xl text-mustard-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-display text-2xl">{b.title}</span>
                  <span className="mt-1.5 block text-lg text-ink-soft">
                    {b.body}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <PointingKid className="mt-4 ml-auto hidden w-full max-w-[380px] translate-x-[26%] lg:block" />
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <figure>
            {/* Phones: same framing as laptops, with the top 10% (the ceiling) trimmed. */}
            <div className="relative aspect-[40/27] overflow-hidden rounded-photo lg:aspect-[4/3]">
              <div className="absolute inset-x-0 bottom-0 aspect-[4/3] lg:inset-0 lg:aspect-auto">
                <Image
                  src={studentsCheering}
                  alt="Revant Himatsingka with a hall full of cheering school children"
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <figcaption className="mt-3 eyebrow text-ink-muted">
              Students cheering during a session with Revant
            </figcaption>
          </figure>

          <div className="mt-10 border-2 border-ink p-6 sm:p-7 lg:mt-36 xl:mt-24">
            <h3 className="border-b-8 border-ink pb-3 eyebrow">
              Our promises to schools
            </h3>
            <ul className="divide-y divide-line">
              {promises.map((p) => (
                <li key={p} className="flex gap-3 py-3.5 text-[17px]">
                  <Check
                    aria-hidden
                    className="mt-1 size-4 shrink-0 text-daily"
                    strokeWidth={3}
                  />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
