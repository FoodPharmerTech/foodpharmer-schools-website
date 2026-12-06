import { Benefits } from "@/components/landing/benefits";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MeetRevant } from "@/components/landing/meet-revant";
import { RecipesTeaser } from "@/components/landing/recipes-teaser";
import { StatsStrip } from "@/components/landing/stats-strip";
import { TheClass } from "@/components/landing/the-class";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <StatsStrip />
        <TheClass />
        <MeetRevant />
        <HowItWorks />
        <Benefits />
        <RecipesTeaser />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
