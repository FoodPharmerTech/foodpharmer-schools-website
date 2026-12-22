import type { ReactNode } from "react";
import { Container, Eyebrow } from "@/components/brand/layout";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { site } from "@/config/site";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** Layout for the Privacy Policy and Terms: summary, contents, sections. */
export function LegalPage({
  eyebrow,
  title,
  summary,
  sections,
}: {
  eyebrow: string;
  title: string;
  summary: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Container className="max-w-3xl pt-14 pb-24 sm:pt-20 sm:pb-32">
          <Eyebrow className="text-ink-muted">{eyebrow}</Eyebrow>
          <h1 className="mt-4 font-display text-[clamp(2.2rem,5.5vw,3.4rem)] leading-[1.1] font-medium tracking-[-0.02em]">
            {title}
          </h1>
          <p className="mt-4 text-sm text-ink-muted">
            Last updated {site.legalUpdated}
          </p>

          <div className="mt-8 rounded-card border border-mustard/60 bg-mustard-wash p-5 text-[17px] leading-relaxed sm:p-6 [&_li]:mt-2 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
            {summary}
          </div>

          <nav aria-label="On this page" className="mt-10">
            <h2 className="eyebrow text-ink-muted">On this page</h2>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-ink-soft underline decoration-ink/20 underline-offset-4 hover:text-ink hover:decoration-ink"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className="mt-12 scroll-mt-24 border-t border-line pt-8 text-[17px] leading-relaxed text-ink-soft [&_a]:text-ink [&_a]:underline [&_a]:decoration-ink/30 [&_a]:underline-offset-4 [&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mt-2 [&_p]:mt-4 [&_strong]:text-ink [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5"
            >
              <h2
                id={`${s.id}-title`}
                className="font-display text-2xl font-medium text-ink sm:text-[1.7rem]"
              >
                {i + 1}. {s.title}
              </h2>
              {s.body}
            </section>
          ))}
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}

/** Email and phone, linked. */
export function ContactLines() {
  return (
    <ul>
      {site.contactEmail && (
        <li>
          Email: <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
        </li>
      )}
      {site.contactPhone && (
        <li>
          Phone:{" "}
          <a href={`tel:${site.contactPhone.replace(/\s/g, "")}`}>
            {site.contactPhone}
          </a>
        </li>
      )}
    </ul>
  );
}
