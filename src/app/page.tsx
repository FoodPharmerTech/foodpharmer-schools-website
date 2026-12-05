import { Benefits } from "@/components/landing/benefits";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MeetRevant } from "@/components/landing/meet-revant";
import { Promises } from "@/components/landing/promises";
import { RecipesTeaser } from "@/components/landing/recipes-teaser";
import { TheClass } from "@/components/landing/the-class";
import { WhySchools } from "@/components/landing/why-schools";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <TheClass />
        <MeetRevant />
        <WhySchools />
        <HowItWorks />
        <Benefits />
        <Promises />
        <RecipesTeaser />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
