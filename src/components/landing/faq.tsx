import { Plus } from "lucide-react";
import { Container, Section, SectionIntro } from "@/components/brand/layout";
import { faqs } from "@/content/landing";

export function Faq() {
  return (
    <Section id="faq" aria-labelledby="faq-title">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <SectionIntro
          number="06"
          label="FAQ"
          title="Questions schools ask"
          titleId="faq-title"
          className="lg:col-span-4"
        />

        <div className="border-t-2 border-ink lg:col-span-7 lg:col-start-6">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus
                  aria-hidden
                  className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-45"
                />
              </summary>
              <p className="max-w-2xl pb-6 text-lg leading-relaxed text-ink-soft">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  );
}
