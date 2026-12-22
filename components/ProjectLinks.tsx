import type { PortfolioProject } from "@/data/projects";

export default function ProjectLinks({ project }: { project: PortfolioProject }) {
  if (!project.liveUrl && !project.repository) return null;
  return (
    <p className="links">
      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Open the live site</a>}
      {project.repository && <a href={project.repository} target="_blank" rel="noopener noreferrer">View the code</a>}
    </p>
  );
}
