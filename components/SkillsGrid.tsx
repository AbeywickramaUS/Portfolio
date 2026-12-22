"use client";

import { useEffect, useState } from "react";
import { useEntranceOnce } from "./useEntranceOnce";

const categories = [
  {
    id: "frontend", label: "Frontend",
    groups: [
      { label: "Web & languages", skills: ["React", "React JS", "Next.js", "JavaScript", "TypeScript", "HTML", "CSS"] },
      { label: "Web tooling", skills: ["Vite", "Bootstrap", "PWA", "LocalStorage"] },
      { label: "UI/UX design", skills: [
        "Glassmorphism", "Neumorphism", "Minimalism", "Bento Grid", "Dark Mode Systems",
        "WCAG Accessibility", "Mobile-First Layout", "Semantic Color Systems",
        "Purposeful Animation", "Forms & Feedback",
      ] },
    ],
  },
  {
    id: "backend", label: "Backend",
    groups: [
      { label: "Frameworks & APIs", skills: ["Node.js", "Express", "Java Servlets", "REST APIs", "MERN", "JWT"] },
      { label: "Languages", skills: ["C", "C++", "Java", "PHP"] },
      { label: "Desktop apps", skills: ["Electron"] },
    ],
  },
  {
    id: "mobile", label: "Mobile",
    groups: [
      { label: "Apps & languages", skills: ["React Native", "Expo", "Flutter", "Dart", "Kotlin", "Android"] },
      { label: "State & UI", skills: ["Provider", "SharedPreferences", "fl_chart", "RecyclerView"] },
    ],
  },
  {
    id: "data", label: "Data",
    groups: [{ label: "Databases & languages", skills: ["PostgreSQL", "MySQL", "Supabase", "MongoDB", "Firebase Realtime Database", "SQL", "Python"] }],
  },
] as const;

type CategoryId = (typeof categories)[number]["id"];
const databases = ["PostgreSQL", "MySQL", "Supabase", "MongoDB", "Firebase Realtime Database"] as const;

function SkillScene({ category, selectedDatabase }: { category: CategoryId; selectedDatabase: string | null }) {
  return (
    <div key={category} className={`skills-forge-visual skills-forge-visual-${category}`} aria-hidden="true">
      {category === "frontend" && (
        <div className="skills-browser-stack">
          <div className="skills-browser-panel skills-browser-back"><span /><span /><span /></div>
          <div className="skills-browser-panel skills-browser-middle"><span /><span /><span /></div>
          <div className="skills-browser-panel skills-browser-front">
            <div className="skills-browser-toolbar"><i /><i /><i /></div>
            <span className="skills-browser-line skills-browser-line-wide" />
            <span className="skills-browser-line" />
            <span className="skills-browser-line skills-browser-line-short" />
          </div>
        </div>
      )}
      {category === "backend" && (
        <div className="skills-backend-network">
          <span className="skills-backend-line" />
          <span className="skills-backend-packet" />
          <span className="skills-backend-node skills-backend-node-one" />
          <span className="skills-backend-node skills-backend-node-two" />
          <span className="skills-backend-node skills-backend-node-three" />
        </div>
      )}
      {category === "mobile" && (
        <div className="skills-phone-pair">
          <div className="skills-phone skills-phone-secondary"><div className="skills-phone-screen"><span className="skills-phone-camera" /><span className="skills-phone-card" /><span className="skills-phone-row" /></div></div>
          <div className="skills-phone">
            <div className="skills-phone-screen">
              <span className="skills-phone-camera" />
              <span className="skills-phone-title" />
              <span className="skills-phone-card" />
              <span className="skills-phone-row" />
              <span className="skills-phone-row skills-phone-row-short" />
            </div>
          </div>
        </div>
      )}
      {category === "data" && (
        <div className="skills-data-scene">
          <span className="skills-data-axis" />
          <svg className="skills-data-path" viewBox="0 0 350 170" focusable="false"><path d="M20 125 C75 30 128 145 177 69 S275 42 330 105" /></svg>
          <span className="skills-data-point" />
          <span className="skills-data-point skills-data-point-second" />
          {databases.map((database, index) => (
            <span
              key={database}
              className="skills-data-column"
              data-selected={selectedDatabase === database}
              style={{ animationDelay: `${index * 50}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SkillsGrid() {
  const sectionRef = useEntranceOnce();
  const [expanded, setExpanded] = useState<CategoryId[]>([]);
  const [hovered, setHovered] = useState<CategoryId | null>(null);
  const [dismissedHover, setDismissedHover] = useState<CategoryId | null>(null);
  const [selectedDatabase, setSelectedDatabase] = useState<string | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const keepOneOpen = () => {
      if (media.matches) {
        setExpanded((current) => current.length > 1 ? current.slice(-1) : current);
        setHovered(null);
        setDismissedHover(null);
      }
    };
    keepOneOpen();
    media.addEventListener("change", keepOneOpen);
    window.addEventListener("resize", keepOneOpen);
    const observer = new ResizeObserver(keepOneOpen);
    observer.observe(document.documentElement);
    return () => {
      media.removeEventListener("change", keepOneOpen);
      window.removeEventListener("resize", keepOneOpen);
      observer.disconnect();
    };
  }, []);

  function isOpen(category: CategoryId) {
    return expanded.includes(category) || (hovered === category && dismissedHover !== category);
  }

  function previewCategory(category: CategoryId) {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      setHovered(category);
      setDismissedHover(null);
    }
  }

  function clearPreview(category: CategoryId) {
    setHovered((current) => current === category ? null : current);
    setDismissedHover((current) => current === category ? null : current);
  }

  function toggleCategory(category: CategoryId) {
    const wasPinned = expanded.includes(category);
    setExpanded((current) => current.includes(category)
      ? current.filter((item) => item !== category)
      : window.matchMedia("(max-width: 900px)").matches ? [category] : [...current, category]);
    setDismissedHover(wasPinned ? category : null);
    if (category === "data" && expanded.includes("data")) setSelectedDatabase(null);
  }

  function selectDatabase(database: string) {
    setExpanded((current) => current.includes("data")
      ? current
      : window.matchMedia("(max-width: 900px)").matches ? ["data"] : [...current, "data"]);
    setSelectedDatabase(database);
  }

  return (
    <section ref={sectionRef} id="skills" className="section-padding relative z-10">
      <div className="skills-forge-layout mx-auto max-w-6xl">
        <div className="skills-forge-heading">
          <p className="editorial-eyebrow">01 <span>/</span> CAPABILITIES</p>
          <h2 className="font-[family-name:var(--font-display)]"><span>Technical</span> <span>Skills</span></h2>
          <p className="skills-editorial-intro">A practical toolkit for designing, building, and refining software.</p>
          <p className="skills-forge-instruction">Choose a panel to explore the craft behind each discipline.</p>
        </div>

        <div className="skills-forge-index" aria-label="Technical skill categories">
            {categories.map((category, index) => (
              <article
                key={category.id}
                className="skills-forge-index-item"
                data-active={isOpen(category.id)}
                onMouseEnter={() => previewCategory(category.id)}
                onMouseLeave={() => clearPreview(category.id)}
              >
                <span className="skills-forge-index-number">0{index + 1} /</span>
                <div className="skills-forge-index-copy">
                  <button type="button" className="skills-forge-index-title" aria-expanded={isOpen(category.id)} aria-controls={`skills-scene-${category.id}`} onClick={() => toggleCategory(category.id)}>
                    <strong>{category.label}</strong>
                    <span>{category.groups.reduce((count, group) => count + group.skills.length, 0)} items</span>
                    <span className="skills-forge-index-arrow" aria-hidden="true">↗</span>
                  </button>
                  <div id={`skills-scene-${category.id}`} className="skills-card-scene" aria-hidden={!isOpen(category.id)}>
                    <div className="skills-card-scene-inner"><SkillScene category={category.id} selectedDatabase={selectedDatabase} /></div>
                  </div>
                  {category.groups.map((group) => (
                    <span className="skills-forge-index-group" key={group.label}>
                      <small>{group.label}</small>
                      <span className="skills-forge-tokens">
                        {group.skills.map((skill, skillIndex) => (
                          category.id === "data" && databases.some((database) => database === skill) ? (
                            <button
                              type="button"
                              className="skills-forge-token skills-forge-database-token"
                              key={skill}
                              aria-pressed={isOpen("data") && selectedDatabase === skill}
                              onClick={() => selectDatabase(skill)}
                            >{skill}</button>
                          ) : (
                            <span className="skills-forge-token" key={skill} style={{ animationDelay: `${Math.min(skillIndex, 8) * 28}ms` }}>{skill}</span>
                          )
                        ))}
                      </span>
                    </span>
                  ))}
                </div>
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}
