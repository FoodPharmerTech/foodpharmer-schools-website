import Image from "next/image";
import { Container, Eyebrow, Section } from "@/components/brand/layout";
import { revant } from "@/content/landing";
import revantTeaching from "../../../public/images/revant-teaching.jpg";

export function MeetRevant() {
  return (
    <Section tone="ink" id="about" aria-labelledby="about-title">
      <Container className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
        <figure className="reveal lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-photo">
            <Image
              src={revantTeaching}
              alt="Revant Himatsingka teaching on stage in a Label Padhega India t-shirt"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <figcaption className="mt-3 eyebrow text-paper/50">
            Revant Himatsingka · Founder, Food Pharmer
          </figcaption>
        </figure>

        <div className="lg:col-span-6 lg:col-start-7">
          <Eyebrow number="02" className="text-paper/60">
            Your teacher
          </Eyebrow>
          <h2
            id="about-title"
            className="mt-5 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance"
          >
            The Label Man <em className="text-mustard">of India</em>
          </h2>
          <p className="mt-8 max-w-xl border-l-2 border-mustard pl-5 font-display text-2xl leading-snug text-paper/90 italic">
            He reads the back of the packet so families don&rsquo;t get fooled
            by the front. Now he teaches children to do it themselves.
          </p>
          <ul className="mt-10 border-t border-paper/15">
            {revant.facts.map((fact, i) => (
              <li
                key={fact}
                className="grid grid-cols-[3rem_1fr] border-b border-paper/15 py-4 text-lg leading-snug text-paper/80"
              >
                <span className="pt-1 eyebrow text-mustard">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
