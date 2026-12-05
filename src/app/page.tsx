import { AboutRevant } from "@/components/landing/about-revant";
import { Benefits } from "@/components/landing/benefits";
import { ClassDetails } from "@/components/landing/class-details";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Principles } from "@/components/landing/principles";
import { RecipesTeaser } from "@/components/landing/recipes-teaser";
import { WhyProgramme } from "@/components/landing/why-programme";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <AboutRevant />
        <WhyProgramme />
        <ClassDetails />
        <HowItWorks />
        <Principles />
        <Benefits />
        <RecipesTeaser />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
