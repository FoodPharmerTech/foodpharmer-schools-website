import { Plus } from "lucide-react";
import { Container, Section, SectionIntro } from "@/components/brand/layout";
import { site } from "@/config/site";
import { faqs } from "@/content/landing";
import { cn } from "@/lib/cn";
import { FaqIllustration } from "./faq-illustration";

export function Faq() {
  return (
    <Section
      id="faq"
      aria-labelledby="faq-title"
      className="pt-12 sm:pt-16 lg:pt-16"
    >
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <SectionIntro
            number="05"
            label="FAQ"
            title="Questions schools ask"
            titleId="faq-title"
          />
          {/* Fills the empty column on wide screens; hidden on phones and tablets. */}
          <FaqIllustration className="mt-14 hidden max-w-xs lg:sticky lg:top-28 lg:block" />
        </div>

        <div className="border-t-2 border-ink lg:col-span-7 lg:col-start-6">
          {faqs.map((f) => (
            <details
              key={f.q}
              className={cn(
                "group border-b border-line",
                "phoneHidden" in f && f.phoneHidden && "hidden lg:block",
              )}
            >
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
          <p className="pt-8 text-lg text-ink-soft">
            Still have a question? Email{" "}
            <a
              href={`mailto:${site.contactEmail}`}
              className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              {site.contactEmail}
            </a>{" "}
            or call{" "}
            <a
              href={`tel:${site.contactPhone?.replace(/\s/g, "")}`}
              className="font-semibold whitespace-nowrap text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              {site.contactPhone}
            </a>
            .
          </p>
        </div>
      </Container>
    </Section>
  );
}
