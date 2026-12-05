import { BadgeCheck } from "lucide-react";
import { Container, Heading, Section } from "@/components/brand/layout";
import { promises } from "@/content/landing";

export function Promises() {
  return (
    <Section tone="wash" aria-labelledby="promise-title">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1fr] lg:gap-16">
        <div>
          <Heading id="promise-title">Our promise to your school</Heading>
          <p className="mt-5 max-w-md text-lg text-ink-soft">
            This is an awareness programme. Real packets may be shown in class,
            only to teach how labels work.
          </p>
        </div>
        <ul className="divide-y-2 divide-ink rounded-sticker-lg border-[3px] border-ink bg-paper shadow-sticker">
          {promises.map((p) => (
            <li
              key={p}
              className="flex items-start gap-4 px-5 py-4 text-lg sm:px-7 sm:py-5"
            >
              <BadgeCheck
                aria-hidden
                className="mt-0.5 size-6 shrink-0 text-daily"
                strokeWidth={2.25}
              />
              {p}
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
