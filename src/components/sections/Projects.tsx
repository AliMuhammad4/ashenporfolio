/**
 * Projects.tsx  (v3)
 * Projects as a 3D card-stack / swap carousel (see ui/ProjectCarousel.tsx).
 * All 7 projects stay in the DOM as real text for ATS / screen readers.
 */

import SectionHeading from "@/components/ui/SectionHeading";
import ProjectCarousel from "@/components/ui/ProjectCarousel";
import { projects } from "@/data/resume";

export default function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="projects-title"
        index="04"
        eyebrow="Projects"
        title="Selected work,"
        accent="at production scale."
        intro="Government platforms, AI booking systems, RAG bot builders, CRMs and learning platforms."
      />
      <ProjectCarousel projects={projects} />
    </section>
  );
}
