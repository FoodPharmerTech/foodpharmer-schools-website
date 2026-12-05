import { Container, DotGrid, Section } from "@/components/brand/layout";
import { DisplayHeading, Eyebrow } from "@/components/brand/typography";
import { principles } from "@/content/landing";

export function Principles() {
  return (
    <Section
      tone="dark"
      aria-labelledby="principles-title"
      className="relative overflow-hidden"
    >
      <DotGrid />
      <Container className="relative">
        <Eyebrow tone="dark">What we promise schools</Eyebrow>
        <DisplayHeading
          id="principles-title"
          tone="dark"
          className="mt-5"
          line1="Our operating"
          line2="principles"
        />

        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
          {principles.map((p, i) => (
            <li key={p.title} className="bg-fp-black p-6">
              <p className="font-display text-5xl leading-none text-fp-yellow">
                {i + 1}
              </p>
              <h3 className="mt-5 font-display text-2xl leading-tight text-white uppercase">
                {p.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">
                {p.body}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
