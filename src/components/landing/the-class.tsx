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
              <h3 className="mt-1 text-2xl font-extrabold font-wide sm:text-3xl">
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

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          {/* "What's inside" — styled like the nutrition panel it teaches */}
          <div className="self-start rounded-sticker border-[3px] border-ink bg-paper p-6 shadow-sticker">
            <h3 className="border-b-[8px] border-ink pb-2 text-2xl font-black font-wide sm:text-3xl">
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

          <div>
            <h3 className="text-2xl font-extrabold font-wide sm:text-3xl">
              Kids learn a simple food code
            </h3>
            <p className="mt-3 max-w-md text-lg text-ink-soft">
              They sort what they eat into three groups, just by reading the
              label.
            </p>
            <ul className="mt-7 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {theClass.foodCode.map((item) => {
                const Shape = codeShape[item.kind];
                return (
                  <li
                    key={item.kind}
                    className="group flex items-center gap-4 rounded-sticker border-2 border-ink bg-paper p-4 sm:flex-col sm:items-start lg:flex-row lg:items-center xl:flex-col xl:items-start"
                  >
                    <Shape className="size-14 shrink-0 transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-12" />
                    <div>
                      <p className="text-lg font-bold">{item.title}</p>
                      <p className="text-ink-soft">{item.body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
