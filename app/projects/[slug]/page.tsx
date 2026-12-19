import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, portfolioProjects } from "@/data/projects";

export function generateStaticParams() { return portfolioProjects.map((project) => ({ slug: project.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = getProject((await params).slug);
  return { title: project ? `${project.title} | Umesha Abeywickrama` : "Project", description: project?.summary };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return (
    <main className="project-detail-page">
      <div className="project-detail-wrap">
        <header className="project-detail-nav">
          <Link href="/" className="project-detail-brand">Umesha<span>.</span></Link>
          <Link href="/#projects" className="project-detail-back">← All projects</Link>
        </header>
        <div className="project-detail-hero">
          <span className="project-detail-kicker">PROJECT / {project.category}</span>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          <div className="project-detail-actions">
            {project.repository && <a href={project.repository} target="_blank" rel="noopener noreferrer" className="project-detail-button project-detail-button-primary">View GitHub repository ↗</a>}
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="project-detail-button">Open live project ↗</a>}
          </div>
        </div>
        {project.image && <div className={`project-detail-image ${["moodmate", "meal-dish-mad"].includes(project.slug) ? "project-detail-image-portrait" : ""}`}>
          <Image src={project.image} alt="" fill className="project-detail-image-backdrop" style={{ objectFit: "cover", filter: "blur(30px)", opacity: 0.3, transform: "scale(1.08)" }} sizes="(max-width: 1200px) 100vw, 1100px" aria-hidden="true" />
          <Image src={project.image} alt={project.imageAlt || project.title} fill className="project-detail-image-main" style={{ objectFit: "contain", padding: "clamp(0.75rem, 2vw, 1.5rem)" }} sizes="(max-width: 1200px) 100vw, 1100px" priority />
        </div>}
        <div className="project-detail-grid">
          <section><span className="project-detail-label">01 / PURPOSE</span><h2>Why it exists</h2><p>{project.purpose}</p></section>
          <section><span className="project-detail-label">02 / BUILD</span><h2>What I worked on</h2><p>{project.contribution}</p></section>
          <section><span className="project-detail-label">03 / FEATURES</span><h2>Key features</h2><ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>
          <section><span className="project-detail-label">04 / SKILLS</span><h2>Skills & technologies</h2><div className="project-detail-skills">{project.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></section>
        </div>
        <footer className="project-detail-footer"><Link href="/#projects">← Back to projects</Link></footer>
      </div>
    </main>
  );
}
