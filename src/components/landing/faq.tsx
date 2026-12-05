import { Plus } from "lucide-react";
import { Container, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow } from "@/components/brand/typography";
import { faqs } from "@/content/landing";

export function Faq() {
  return (
    <Section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
      <Container className="grid gap-10 lg:grid-cols-[0.7fr_1fr] lg:gap-16">
        <div>
          <Eyebrow>Questions</Eyebrow>
          <DisplayHeading
            id="faq-title"
            className="mt-5"
            line1="Frequently"
            line2="asked"
          />
        </div>

        <div className="divide-y divide-fp-line border-y border-fp-line">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-fp-black [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus
                  aria-hidden
                  className="size-6 shrink-0 text-fp-ink-500 transition-transform group-open:rotate-45"
                />
              </summary>
              <p className="-mt-1 pr-10 pb-6 text-base leading-relaxed sm:text-lg">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  );
}
