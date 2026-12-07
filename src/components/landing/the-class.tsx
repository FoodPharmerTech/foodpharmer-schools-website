import { Video } from "lucide-react";
import Image from "next/image";
import { Container, Section, SectionIntro } from "@/components/brand/layout";
import { theClass } from "@/content/landing";
import classroomSession from "../../../public/images/classroom-session.jpg";

const codeDot = {
  daily: "bg-daily",
  sometimes: "bg-sometimes",
  avoid: "bg-avoid",
} as const;

export function TheClass() {
  return (
    <Section id="the-class" aria-labelledby="class-title">
      <Container>
        <SectionIntro
          number="01"
          label="The class"
          title="Two periods. One video. A skill for life."
          titleId="class-title"
        >
          Revant teaches the first half on video. Your teacher runs the second
          half, so the lesson belongs to your school.
        </SectionIntro>

        {/* The 30 + 30 split, read like a timetable. */}
        <ol className="mt-14 grid reveal border-t-2 border-ink sm:grid-cols-2">
          {theClass.timeline.map((part, i) => (
            <li
              key={part.title}
              className={
                i === 0
                  ? "py-8 sm:pr-10"
                  : "border-t border-line py-8 sm:border-t-0 sm:border-l sm:pl-10"
              }
            >
              <p className="eyebrow text-mustard-ink">{part.minutes}</p>
              <h3 className="mt-3 font-display text-3xl">{part.title}</h3>
              <p className="mt-2 max-w-md text-lg text-ink-soft">{part.body}</p>
            </li>
          ))}
        </ol>

        <figure className="mt-4 reveal">
          <div className="relative aspect-[16/9] overflow-hidden rounded-photo sm:aspect-[21/9]">
            <Image
              src={classroomSession}
              alt="Revant holds out a juice pack while a student answers into a microphone"
              fill
              placeholder="blur"
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover object-[50%_40%]"
            />
          </div>
          <figcaption className="mt-3 eyebrow text-ink-muted">
            Reading a juice pack with students
          </figcaption>
        </figure>

        <div className="mt-20 grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h3 className="border-b-2 border-ink pb-3 eyebrow">
              What students learn
            </h3>
            <ol className="divide-y divide-line">
              {theClass.inside.map((topic, i) => (
                <li
                  key={topic.name}
                  className="grid grid-cols-[3rem_1fr] items-baseline py-5"
                >
                  <span className="font-display text-2xl text-mustard-ink">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-xl font-semibold">
                      {topic.name}
                    </span>
                    <span className="mt-1 block text-ink-soft">
                      {topic.note}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <h3 className="border-b-2 border-ink pb-3 eyebrow">
              The food code they take home
            </h3>
            <ul className="divide-y divide-line">
              {theClass.foodCode.map((c) => (
                <li key={c.kind} className="flex items-baseline gap-4 py-5">
                  <span
                    aria-hidden
                    className={`size-3 shrink-0 translate-y-[-1px] rounded-full ${codeDot[c.kind]}`}
                  />
                  <span>
                    <span className="block text-xl font-semibold">
                      {c.title}
                    </span>
                    <span className="mt-1 block text-ink-soft">{c.body}</span>
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-8 flex gap-3 border-l-2 border-mustard pl-4 text-ink-soft">
              <Video aria-hidden className="mt-0.5 size-5 shrink-0" />
              {theClass.training}
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
