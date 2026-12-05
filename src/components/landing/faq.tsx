import { Plus } from "lucide-react";
import { Container, Heading, Section } from "@/components/brand/layout";
import { faqs } from "@/content/landing";

export function Faq() {
  return (
    <Section id="faq" aria-labelledby="faq-title">
      <Container className="grid gap-10 lg:grid-cols-[0.7fr_1fr] lg:gap-16">
        <Heading id="faq-title">Questions schools ask</Heading>

        <div className="space-y-3">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-sticker border-2 border-ink bg-paper open:bg-mustard-wash open:shadow-sticker-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sticker px-5 py-4 text-lg font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-mustard transition-transform duration-200 group-open:rotate-45">
                  <Plus aria-hidden className="size-4" strokeWidth={3} />
                </span>
              </summary>
              <p className="px-5 pb-5 text-lg text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  );
}
