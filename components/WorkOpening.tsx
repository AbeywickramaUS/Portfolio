import Image from "next/image";
import type { PortfolioProject } from "@/data/projects";

/** The section title at poster size, with the project screens dealt out between its two words. */
export default function WorkOpening({ projects }: { projects: PortfolioProject[] }) {
  return (
    <div className="opening">
      <div className="opening-view">
        <h2 id="work-title"><span>Selected</span> <span>work</span></h2>
        <div className="deal" aria-hidden="true">
          {projects.map((project) => project.image && (
            <div key={project.slug} className={`deal-card deal-${project.slug}`}>
              <Image src={project.image.src} alt="" width={project.image.width} height={project.image.height} sizes="(max-width: 800px) 60vw, 34vw" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
