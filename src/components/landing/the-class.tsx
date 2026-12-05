import { Video } from "lucide-react";
import {
  LeafShape,
  OctagonShape,
  TriangleShape,
} from "@/components/brand/food-shapes";
import { Container, Heading, Section } from "@/components/brand/layout";
import { theClass } from "@/content/landing";
import { cn } from "@/lib/cn";

const codeShape = {
  daily: LeafShape,
  sometimes: TriangleShape,
  avoid: OctagonShape,
} as const;

export function TheClass() {
  return (
    <Section tone="wash" id="the-class" aria-labelledby="class-title">
      <Container>
        <Heading id="class-title" className="max-w-3xl">
          One hour. Two periods. A skill for life.
        </Heading>

        {/* The hour, drawn to scale: 30 min video + 30 min activities */}
        <ol className="mt-10 grid overflow-hidden rounded-sticker-lg border-[3px] border-ink shadow-sticker sm:grid-cols-2">
          {theClass.timeline.map((part, i) => (
            <li
              key={part.title}
              className={cn(
                "p-6 sm:p-8",
                i === 0
                  ? "bg-ink text-paper"
                  : "border-t-[3px] border-ink bg-paper sm:border-t-0 sm:border-l-[3px]",
              )}
            >
              <p
                className={cn(
                  "font-hand text-xl",
                  i === 0 ? "text-mustard" : "text-ink-soft",
                )}
              >
                {part.minutes}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold font-display sm:text-3xl">
                {part.title}
              </h3>
              <p
                className={cn(
                  "mt-2 text-lg",
                  i === 0 ? "text-paper/75" : "text-ink-soft",
                )}
              >
                {part.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex items-start gap-3 rounded-sticker border-2 border-dashed border-ink/50 p-4 text-lg sm:items-center">
          <Video aria-hidden className="mt-0.5 size-6 shrink-0 sm:mt-0" />
          <p>{theClass.training}</p>
        </div>

        <div className="mt-16 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          {/* "What's inside" — styled like the nutrition panel it teaches */}
          <div className="rounded-sticker border-[3px] border-ink bg-paper p-6 shadow-sticker">
            <h3 className="border-b-[8px] border-ink pb-2 text-2xl font-black font-display sm:text-3xl">
              What&rsquo;s inside the class
            </h3>
            <dl>
              {theClass.inside.map((row, i) => (
                <div
                  key={row.name}
                  className={cn(
                    "flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6",
                    i < theClass.inside.length - 1 && "border-b border-ink/30",
                  )}
                >
                  <dt className="text-lg font-bold">{row.name}</dt>
                  <dd className="text-ink-soft sm:text-right">{row.note}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <p className="max-w-md text-2xl font-extrabold font-display sm:text-3xl">
              Kids leave with a food code they can use on any packet.
            </p>
            <ul className="mt-6 flex flex-wrap gap-3">
              {theClass.foodCode.map((item) => {
                const Shape = codeShape[item.kind];
                return (
                  <li
                    key={item.kind}
                    className="flex items-center gap-2 rounded-full border-2 border-ink bg-paper py-1.5 pr-4 pl-1.5 font-semibold"
                  >
                    <Shape className="size-8" />
                    {item.title}
                  </li>
                );
              })}
            </ul>
            <a
              href="#food-code"
              className="mt-6 inline-block font-hand text-2xl text-ink underline decoration-avoid decoration-wavy underline-offset-6 hover:decoration-ink"
            >
              Try it yourself below
            </a>
          </div>
        </div>
      </Container>
    </Section>
  );
}
