import { Benefits } from "@/components/landing/benefits";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { FoodCodeGame } from "@/components/landing/food-code-game";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MeetRevant } from "@/components/landing/meet-revant";
import { Promises } from "@/components/landing/promises";
import { RecipesTeaser } from "@/components/landing/recipes-teaser";
import { SugarSpoons } from "@/components/landing/sugar-spoons";
import { SugarTicker } from "@/components/landing/sugar-ticker";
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
        <SugarTicker />
        <TheClass />
        <FoodCodeGame />
        <SugarSpoons />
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
