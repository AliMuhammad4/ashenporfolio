/**
 * page.tsx (home)
 * Composes the portfolio: intro loader, navbar and the six resume sections.
 * Section order here = order on the page. All content comes from src/data/resume.ts.
 */

import Footer from "@/components/layout/Footer";
import IntroLoader from "@/components/layout/IntroLoader";
import Navbar from "@/components/layout/Navbar";
import Contact from "@/components/sections/Contact";
import Education from "@/components/sections/Education";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Summary from "@/components/sections/Summary";

export default function Home() {
  return (
    <>
      <IntroLoader />
      <Navbar />
      <main id="main">
        <Hero />
        <Summary />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
