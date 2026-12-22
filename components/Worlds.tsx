import Link from "next/link";
import type { ReactNode } from "react";
import ProjectLinks from "@/components/ProjectLinks";
import ProjectShot from "@/components/ProjectShot";
import Tilt from "@/components/Tilt";
import WorldFrame from "@/components/WorldFrame";
import type { PortfolioProject } from "@/data/projects";

/* Each project gets a full screen of its own, told with an object from its subject. */

const faces = [
  { name: "calm", color: "#8fd0c1", mouth: "M34 62 Q50 72 66 62", eyes: "M30 42 q6 6 12 0 M58 42 q6 6 12 0" },
  { name: "happy", color: "#ffc857", mouth: "M30 56 Q50 84 70 56 Z", eyes: "M34 40 v6 M66 40 v6" },
  { name: "cross", color: "#ff6a45", mouth: "M34 70 Q50 56 66 70", eyes: "M28 36 l14 7 M72 36 l-14 7" },
  { name: "tired", color: "#b9c7ee", mouth: "M38 66 h24", eyes: "M29 44 h13 M58 44 h13" },
  { name: "surprised", color: "#f3a6bd", mouth: "M50 56 a8 9 0 1 0 .1 0 Z", eyes: "M35 38 v5 M65 38 v5" },
];

function Receipt({ project }: { project: PortfolioProject }) {
  return (
    <div className="printer">
      <div className="printer-slot" aria-hidden="true" />
      <div className="paper-clip">
        <div className="paper">
          <p className="paper-lead">{project.summary}</p>
          <ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          <ProjectLinks project={project} />
          <span className="barcode" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

function Tag({ project }: { project: PortfolioProject }) {
  return (
    <div className="tag">
      <p>{project.summary}</p>
      <ProjectLinks project={project} />
    </div>
  );
}

function World({ project, title, children, props }: { project: PortfolioProject; title: ReactNode; children: ReactNode; props?: ReactNode }) {
  return (
    <WorldFrame slug={project.slug}>
      <div className="world-view">
        <h3><Link href={`/projects/${project.slug}`} aria-label={project.title}>{title}</Link></h3>
        <Link href={`/projects/${project.slug}`} className="world-screen" tabIndex={-1} aria-hidden="true">
          <Tilt><ProjectShot project={project} sizes="(max-width: 800px) 100vw, 900px" /></Tilt>
          {props}
        </Link>
        {children}
      </div>
    </WorldFrame>
  );
}

export default function Worlds({ projects }: { projects: PortfolioProject[] }) {
  return projects.map((project) => {
    if (project.slug === "pos-system") {
      return <World key={project.slug} project={project} title={<>POS <span>System</span></>}><Receipt project={project} /></World>;
    }
    if (project.slug === "gifmira") {
      return (
        <World key={project.slug} project={project} title="GifMira" props={
          <span className="wrap">
            <span className="wrap-half" /><span className="wrap-half" />
            <span className="ribbon ribbon-down" /><span className="ribbon ribbon-across" />
            <svg className="bow" viewBox="0 0 200 130">
              <path d="M96 60 C60 0 6 6 12 44 C16 78 66 80 96 62Z M104 60 C140 0 194 6 188 44 C184 78 134 80 104 62Z" fill="#e8b65a" />
              <path d="M92 64 C78 92 62 108 44 124 L72 122 C88 106 98 88 102 68Z M108 64 C122 92 138 108 156 124 L128 122 C112 106 102 88 98 68Z" fill="#cf9836" />
              <path d="M92 56 C70 32 44 28 30 42 M108 56 C130 32 156 28 170 42" fill="none" stroke="#b67f25" strokeWidth="4" strokeLinecap="round" />
              <rect x="84" y="42" width="32" height="34" rx="10" fill="#f3ca78" />
            </svg>
          </span>
        }><Tag project={project} /></World>
      );
    }
    if (project.slug === "moodmate") {
      return (
        <World key={project.slug} project={project} title={<><span>Mood</span><span>Mate</span></>} props={
          <span className="faces">
            {faces.map((face) => (
              <svg key={face.name} className={`face face-${face.name}`} viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="49" fill={face.color} />
                <path d={face.eyes} fill="none" stroke="#181b33" strokeWidth="6" strokeLinecap="round" />
                <path d={face.mouth} fill={face.mouth.endsWith("Z") ? "#181b33" : "none"} stroke="#181b33" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ))}
          </span>
        }><Tag project={project} /></World>
      );
    }
    return <World key={project.slug} project={project} title={<><span>Selling</span> <span>Price</span> <span>Calculator</span></>}><Tag project={project} /></World>;
  });
}
