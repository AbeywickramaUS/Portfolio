"use client";

import { useState } from "react";
import { useEntranceOnce } from "./useEntranceOnce";

const categories = [
  {
    id: "frontend", label: "Frontend",
    groups: [
      { label: "Web & languages", skills: ["React", "React JS", "JavaScript", "TypeScript", "HTML", "CSS"] },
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
      { label: "Frameworks & APIs", skills: ["Node.js", "Express", "REST APIs", "MERN"] },
      { label: "Languages", skills: ["C", "C++", "Java", "PHP"] },
    ],
  },
  {
    id: "mobile", label: "Mobile",
    groups: [{ label: "Apps & language", skills: ["React Native", "Expo", "Flutter", "Dart"] }],
  },
  {
    id: "data", label: "Data",
    groups: [{ label: "Databases & languages", skills: ["MySQL", "Supabase", "MongoDB", "SQL", "Python"] }],
  },
] as const;

type CategoryId = (typeof categories)[number]["id"];

const developmentTools = [
  { name: "Google Antigravity IDE", role: "IDE", primary: true },
  { name: "VS Code", role: "Editor", primary: false },
  { name: "Git & GitHub", role: "Version control", primary: false },
  { name: "Postman", role: "API workflow", primary: false },
  { name: "Figma", role: "Design", primary: false },
];

function SkillScene({ category }: { category: CategoryId }) {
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
        <div className="skills-phone">
          <div className="skills-phone-screen">
            <span className="skills-phone-camera" />
            <span className="skills-phone-title" />
            <span className="skills-phone-card" />
            <span className="skills-phone-row" />
            <span className="skills-phone-row skills-phone-row-short" />
          </div>
        </div>
      )}
      {category === "data" && (
        <div className="skills-data-scene">
          <span className="skills-data-axis" />
          <span className="skills-data-column skills-data-column-one" />
          <span className="skills-data-column skills-data-column-two" />
          <span className="skills-data-column skills-data-column-three" />
          <span className="skills-data-column skills-data-column-four" />
        </div>
      )}
    </div>
  );
}

export default function SkillsGrid() {
  const sectionRef = useEntranceOnce();
  const [active, setActive] = useState<CategoryId | null>(null);

  return (
    <section ref={sectionRef} id="skills" className="section-padding relative z-10">
      <div className="skills-forge-layout mx-auto max-w-6xl">
        <div className="skills-forge-heading">
          <p className="editorial-eyebrow">01 <span>/</span> CAPABILITIES</p>
          <h2 className="font-[family-name:var(--font-display)]"><span>Technical</span> <span>Skills</span></h2>
          <p className="skills-editorial-intro">A practical toolkit for designing, building, and refining software.</p>
          <p className="skills-forge-instruction">Choose a panel to explore the craft behind each discipline.</p>
        </div>

        <div className="skills-forge-content">
          <div className="skills-forge-stage">
            {active === null ? (
              <div className="skills-forge-intro">
                <span className="skills-forge-monogram" aria-hidden="true">U</span>
                <div className="skills-forge-panels">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      className={`skills-forge-panel skills-forge-panel-${category.id}`}
                      onClick={() => setActive(category.id)}
                      aria-label={`Explore ${category.label} skills`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <SkillScene category={active} />
            )}
          </div>

          <div className="skills-forge-index" aria-label="Technical skill categories">
            {categories.map((category, index) => (
              <button
                key={category.id}
                type="button"
                className="skills-forge-index-item"
                data-active={active === category.id}
                aria-pressed={active === category.id}
                onClick={() => setActive(category.id)}
              >
                <span className="skills-forge-index-number">0{index + 1}</span>
                <span className="skills-forge-index-copy">
                  <strong>{category.label}</strong>
                  {category.groups.map((group) => (
                    <span className="skills-forge-index-group" key={group.label}>
                      <small>{group.label}</small>
                      <span>{group.skills.join(" · ")}</span>
                    </span>
                  ))}
                </span>
                <span className="skills-forge-index-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
          <div className="skills-forge-tools">
            <div className="skills-tools-heading">
              <span>WORKFLOW <i>/</i> 05 TOOLS</span>
              <strong>Tools &amp; Development Environments</strong>
            </div>
            <ol className="skills-tools-flow">
              {developmentTools.map((tool, index) => (
                <li className="skills-tool-step" key={tool.name}>
                  <span className="skills-tool-step-number">0{index + 1} / {tool.role}</span>
                  <strong>{tool.name}</strong>
                  {tool.primary && <span className="skills-tool-step-primary">Primary</span>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
