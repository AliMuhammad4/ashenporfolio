/**
 * page.tsx (home)
 * Composes the portfolio: intro loader, navbar and the six resume sections.
 * Section order here = order on the page. All content comes from src/data/resume.ts.
 */

import Footer from "@/components/layout/Footer";
import IntroLoader from "@/components/layout/IntroLoader";
import CardSpotlight from "@/components/layout/CardSpotlight";
import RevealManager from "@/components/layout/RevealManager";
import ScrollProgress from "@/components/layout/ScrollProgress";
import Navbar from "@/components/layout/Navbar";
import Contact from "@/components/sections/Contact";
import Education from "@/components/sections/Education";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Highlights from "@/components/sections/Highlights";
import TechMarquee from "@/components/sections/TechMarquee";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Summary from "@/components/sections/Summary";

export default function Home() {
  return (
    <>
      <IntroLoader />
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <Hero />
        {/* Skills logo strip: prominent, right below the hero. */}
        <TechMarquee />
        <Summary />
        <Highlights />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
      {/* Last: its effect runs after the whole page has hydrated. */}
      <RevealManager />
      <CardSpotlight />
    </>
  );
}
