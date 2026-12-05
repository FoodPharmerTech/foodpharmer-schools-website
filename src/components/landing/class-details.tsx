import Image from "next/image";
import { FeatureCard } from "@/components/brand/cards";
import { Container, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow } from "@/components/brand/typography";
import { classDetails } from "@/content/landing";
import classroomSession from "../../../public/images/classroom-session.jpg";

export function ClassDetails() {
  return (
    <Section aria-labelledby="class-title">
      <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <Eyebrow>What happens in the class</Eyebrow>
          <DisplayHeading
            id="class-title"
            className="mt-5"
            line1="Details of"
            line2="the class"
          />
          <p className="mt-6 text-lg leading-relaxed">{classDetails.intro}</p>

          <div className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl">
            {classDetails.split.map((s, i) => (
              <div
                key={s.label}
                className={
                  i === 0
                    ? "bg-fp-black p-5 text-white sm:p-6"
                    : "bg-fp-yellow p-5 text-fp-black sm:p-6"
                }
              >
                <p
                  className={
                    i === 0
                      ? "font-display text-4xl leading-none text-fp-yellow sm:text-5xl"
                      : "font-display text-4xl leading-none sm:text-5xl"
                  }
                >
                  {s.value}
                </p>
                <p className="mt-3 text-[15px] leading-snug font-semibold">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex gap-4 border-t-2 border-fp-black pt-6">
            <span
              aria-hidden
              className="mt-1 h-6 w-2 shrink-0 -skew-x-12 rounded-sm bg-fp-yellow"
            />
            <p className="text-lg leading-relaxed">
              <strong className="text-fp-black">
                {classDetails.training.title}
              </strong>{" "}
              {classDetails.training.body}
            </p>
          </div>
        </div>

        <div>
          <Image
            src={classroomSession}
            alt="Revant holding a juice pack while a student in a school hall answers a question into a microphone"
            sizes="(min-width: 1024px) 45vw, 90vw"
            placeholder="blur"
            className="aspect-[16/9] w-full rounded-2xl border-[3px] border-fp-yellow object-cover"
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {classDetails.topics.map((t, i) => (
              <FeatureCard
                key={t.title}
                number={String(i + 1).padStart(2, "0")}
                title={t.title}
              >
                {t.body}
              </FeatureCard>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
