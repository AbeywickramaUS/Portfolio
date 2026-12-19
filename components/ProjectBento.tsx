"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GlassCard from "./GlassCard";
import { portfolioProjects } from "@/data/projects";
import { useEntranceOnce } from "./useEntranceOnce";

const projectOrder = ["moodmate", "aquavet", "gifmira", "pos-system", "tourism-management", "e-commerce-platforms", "selling-price-calculator", "meal-dish-mad"];
const selectedProjects = projectOrder.map((slug) => portfolioProjects.find((project) => project.slug === slug)).filter((project): project is (typeof portfolioProjects)[number] => Boolean(project));

export default function ProjectBento() {
  const sectionRef = useEntranceOnce();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [activeTouchProject, setActiveTouchProject] = useState<string | null>(null);

  const finishTouch = (index: number, x: number, y: number) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = x - start.x;
    const dy = y - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      const nextIndex = Math.min(selectedProjects.length - 1, Math.max(0, index + (dx < 0 ? 1 : -1)));
      const next = selectedProjects[nextIndex];
      setActiveTouchProject(next.slug);
      if (nextIndex !== index) {
        document.getElementById(`project-${next.slug}`)?.scrollIntoView({
          block: "nearest",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
      }
    } else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const slug = selectedProjects[index].slug;
      setActiveTouchProject((current) => current === slug ? null : slug);
    }
  };

  return (
    <section ref={sectionRef} id="projects" className="section-padding relative z-10">
      <div className="mx-auto max-w-6xl">
        <div>
          <p className="editorial-eyebrow">02 <span>/</span> SELECTED WORK</p>
          <h2 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl">Selected <span className="gradient-text">Work</span></h2>
          <p className="selected-work-intro">Projects across mobile, web, and practical business software.</p>
          <div className="mb-10 h-1 w-16 rounded-full bg-gradient-to-r from-neon-cyan to-neon-violet" />
        </div>
        <div className="selected-work-grid">
          {selectedProjects.map((project, index) => (
            <div
              key={project.slug}
              data-touch-active={activeTouchProject === project.slug}
              className={index === 0 ? "project-featured" : index < 3 ? "project-spotlight" : index < 6 ? "project-strip" : "project-secondary"}
              onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
              onTouchEnd={(event) => { finishTouch(index, event.changedTouches[0].clientX, event.changedTouches[0].clientY); }}
              onTouchCancel={() => { touchStart.current = null; }}
            >
              <GlassCard hover={false} className="project-card h-full overflow-hidden" id={`project-${project.slug}`}>
                <div className="project-card-visual relative" style={{ aspectRatio: "16 / 10" }}>
                  {project.image ? <>
                    <Image src={project.image} alt="" fill className="project-card-image-backdrop" style={{ objectFit: "cover", filter: "blur(22px)", opacity: 0.35, transform: "scale(1.12)" }} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" aria-hidden="true" />
                    <Image src={project.image} alt={project.imageAlt || project.title} fill className="project-card-image" style={{ objectFit: "contain", padding: "0.45rem" }} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                  </> : project.logo ? <Image src={project.logo} alt={`${project.title} logo`} width={128} height={128} className="project-card-logo" /> : <span className="project-card-monogram" aria-hidden="true">{project.title.split(" ").map((word) => word[0]).join("").slice(0, 3)}</span>}
                </div>
                <div className="project-card-content">
                  <span className="project-card-category">{project.category}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="project-card-skills">{project.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>
                  <Link className="project-card-link" href={`/projects/${project.slug}`}>View in browser <span aria-hidden="true">↗</span></Link>
                </div>
              </GlassCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
