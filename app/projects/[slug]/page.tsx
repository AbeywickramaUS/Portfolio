import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectLinks from "@/components/ProjectLinks";
import ProjectShot from "@/components/ProjectShot";
import { getProject, portfolioProjects } from "@/data/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  return { title: project ? `${project.title}, by Umesha Abeywickrama` : "Project", description: project?.summary };
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = portfolioProjects[(portfolioProjects.indexOf(project) + 1) % portfolioProjects.length];

  return (
    <>
      <header>
        <nav className="bar" aria-label="Main">
          <Link href="/" className="brand">Umesha Abeywickrama</Link>
          <Link href="/#work">Work</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </header>

      <main id="main" className="project">
        <div className="project-head">
          <h1>{project.title}</h1>
          <div>
            <p className="lead">{project.summary}</p>
            <ProjectLinks project={project} />
          </div>
        </div>

        <ProjectShot project={project} sizes="(max-width: 1100px) 100vw, 1000px" eager />

        <div className="project-notes">
          <section>
            <h2>The need</h2>
            <p>{project.purpose}</p>
          </section>
          <section>
            <h2>My part</h2>
            <p>{project.contribution}</p>
          </section>
          <section>
            <h2>What it does</h2>
            <ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          </section>
          <section>
            <h2>Built with</h2>
            <p>{project.kind}, using {project.skills.join(", ")}.</p>
          </section>
        </div>
      </main>

      <Link href={`/projects/${next.slug}`} className="next">
        <span>Next project</span>
        <strong>{next.title}</strong>
      </Link>
    </>
  );
}
