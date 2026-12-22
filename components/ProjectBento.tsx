"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { portfolioProjects } from "@/data/projects";
import { useEntranceOnce } from "./useEntranceOnce";
import { useNavScene } from "./useNavScene";

const projectOrder = ["moodmate", "aquavet", "gifmira", "pos-system", "tourism-management", "e-commerce-platforms", "selling-price-calculator", "meal-dish-mad"];
const selectedProjects = projectOrder.map((slug) => portfolioProjects.find((project) => project.slug === slug)).filter((project): project is (typeof portfolioProjects)[number] => Boolean(project));
const groupSize = 3;
const groupCount = Math.ceil(selectedProjects.length / groupSize);

export default function ProjectBento() {
  const sectionRef = useEntranceOnce();
  const { sceneRef, playId } = useNavScene("projects");
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const frameRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const groupIndex = Math.floor(activeIndex / groupSize);
  const showcaseProjects = selectedProjects.slice(groupIndex * groupSize, (groupIndex + 1) * groupSize);
  const activeProject = selectedProjects[activeIndex];

  const selectGroup = (nextGroup: number) => {
    if (nextGroup < 0 || nextGroup >= groupCount) return;
    setActiveIndex(nextGroup * groupSize);
  };

  const handleFrameKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const current = groupIndex * groupSize + index;
    const next = event.key === "ArrowRight" ? (current + 1) % selectedProjects.length
      : event.key === "ArrowLeft" ? (current + selectedProjects.length - 1) % selectedProjects.length
      : event.key === "Home" ? groupIndex * groupSize
      : event.key === "End" ? groupIndex * groupSize + showcaseProjects.length - 1
      : null;
    if (next === null) return;
    event.preventDefault();
    setActiveIndex(next);
    requestAnimationFrame(() => frameRefs.current[next]?.focus());
  };

  const finishTouch = (x: number, y: number) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = x - start.x;
    const dy = y - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      selectGroup(groupIndex + (dx < 0 ? 1 : -1));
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
        <div ref={sceneRef} className="work-forge">
          <div
            key={`${playId}-${groupIndex}`}
            className={`work-forge-stage ${playId > 0 ? "is-playing" : ""}`}
            data-count={showcaseProjects.length}
            aria-label={`Project group ${groupIndex + 1} of ${groupCount}`}
            onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
            onTouchEnd={(event) => finishTouch(event.changedTouches[0].clientX, event.changedTouches[0].clientY)}
            onTouchCancel={() => { touchStart.current = null; }}
          >
            <span className="work-forge-u" aria-hidden="true">U</span>
            {showcaseProjects.map((project, index) => (
              <button
                key={project.slug}
                ref={(element) => { frameRefs.current[groupIndex * groupSize + index] = element; }}
                type="button"
                className={`work-forge-frame work-forge-frame-${index}`}
                data-active={activeProject.slug === project.slug}
                aria-label={`Show ${project.title} project`}
                aria-pressed={activeProject.slug === project.slug}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse" || event.pointerType === "pen") {
                    setActiveIndex(groupIndex * groupSize + index);
                  }
                }}
                onPointerDown={(event) => {
                  if (event.pointerType === "touch") setActiveIndex(groupIndex * groupSize + index);
                }}
                onClick={() => setActiveIndex(groupIndex * groupSize + index)}
                onFocus={() => setActiveIndex(groupIndex * groupSize + index)}
                onKeyDown={(event) => handleFrameKey(event, index)}
              >
                <span className="work-forge-frame-inner">
                  {project.image && <Image src={project.image} alt={project.imageAlt || project.title} fill sizes="(max-width: 768px) 45vw, 220px" />}
                </span>
              </button>
            ))}
          </div>
          <div className="work-forge-details" aria-live="polite">
            <p className="work-forge-kicker">PROJECT <span>{String(activeIndex + 1).padStart(2, "0")} / {String(selectedProjects.length).padStart(2, "0")}</span></p>
            <h3>{activeProject.title}</h3>
            <p>{activeProject.summary}</p>
            <ul aria-label="Technologies used">
              {activeProject.skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
            <div className="work-forge-links">
              <Link href={`/projects/${activeProject.slug}`}>View project <span aria-hidden="true">↗</span></Link>
              {activeProject.repository && <a href={activeProject.repository} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>}
              {activeProject.liveUrl && <a href={activeProject.liveUrl} target="_blank" rel="noopener noreferrer">Live site <span aria-hidden="true">↗</span></a>}
            </div>
          </div>
        </div>
        <div className="work-forge-pagination" aria-label="Project groups">
          <button type="button" onClick={() => selectGroup(groupIndex - 1)} disabled={groupIndex === 0} aria-label="Previous project group">← <span>Previous</span></button>
          <div className="work-forge-pages">
            {Array.from({ length: groupCount }, (_, index) => (
              <button key={index} type="button" onClick={() => selectGroup(index)} aria-current={groupIndex === index ? "page" : undefined} aria-label={`Show project group ${index + 1}`}>{String(index + 1).padStart(2, "0")}</button>
            ))}
          </div>
          <button type="button" onClick={() => selectGroup(groupIndex + 1)} disabled={groupIndex === groupCount - 1} aria-label="Next project group"><span>Next</span> →</button>
        </div>
      </div>
    </section>
  );
}
