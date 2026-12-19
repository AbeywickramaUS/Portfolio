"use client";

import { useState } from "react";
import NeumorphicChip from "./NeumorphicChip";
import { useEntranceOnce } from "./useEntranceOnce";

const skillCategories = [
  {
    title: "Languages",
    icon: "⚡",
    skills: ["C", "C++", "Python", "Java", "HTML", "CSS", "PHP", "SQL", "TypeScript", "Dart"],
  },
  {
    title: "Frameworks & Runtimes",
    icon: "🔧",
    skills: ["React JS", "React Native", "Node.js", "Flutter", "Express", "MERN"],
  },
  {
    title: "Databases",
    icon: "🗄️",
    skills: ["MongoDB", "MySQL", "SQL"],
  },
  {
    title: "UI/UX Design Intelligence",
    icon: "🎨",
    skills: [
      "Glassmorphism",
      "Neumorphism",
      "Minimalism",
      "Bento Grid",
      "Dark Mode Systems",
      "WCAG Accessibility",
      "Mobile-First Layout",
      "Semantic Color Systems",
      "Purposeful Animation",
      "Forms & Feedback",
    ],
  },
];

const tools = [
  { name: "Google Antigravity IDE", primary: true },
  { name: "VS Code", primary: false },
  { name: "Git & GitHub", primary: false },
  { name: "Postman", primary: false },
  { name: "Figma", primary: false },
];

export default function SkillsGrid() {
  const sectionRef = useEntranceOnce();
  const [activeTouchCategory, setActiveTouchCategory] = useState<string | null>(null);
  return (
    <section ref={sectionRef} id="skills" className="section-padding relative z-10">
      <div className="max-w-6xl mx-auto skills-editorial-layout">
        <div>
          <p className="editorial-eyebrow">01 <span>/</span> CAPABILITIES</p>
          <h2 className="text-3xl sm:text-4xl font-bold font-[family-name:var(--font-display)] mb-2">
            <span>Technical</span> <span className="gradient-text">Skills</span>
          </h2>
          <p className="skills-editorial-intro">A practical toolkit for designing, building, and refining software.</p>
          <div className="w-16 h-1 bg-gradient-to-r from-neon-cyan to-neon-violet rounded-full mb-10" />
        </div>

        {/* Skill Categories */}
        <div className="skills-ledger grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {skillCategories.map((category) => (
            <div
              key={category.title}
              className="glass rounded-2xl p-6 skill-ledger-row"
              tabIndex={0}
              aria-label={`${category.title}: ${category.skills.join(", ")}`}
              data-touch-active={activeTouchCategory === category.title}
              onPointerUp={(event) => {
                if (event.pointerType === "touch") {
                  setActiveTouchCategory((current) => current === category.title ? null : category.title);
                }
              }}
            >
              <h3 className="text-lg font-semibold font-[family-name:var(--font-display)] text-text-primary mb-4 flex items-center gap-2">
                {category.title}
              </h3>
              <div className="flex flex-wrap gap-3">
                {category.skills.map((skill) => (
                  <div key={skill}>
                    <NeumorphicChip>{skill}</NeumorphicChip>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Tools & IDEs */}
        <div className="skills-toolbox glass rounded-2xl p-6">
          <h3 className="text-lg font-semibold font-[family-name:var(--font-display)] text-text-primary mb-4 flex items-center gap-2">
            Tools & Development Environments
          </h3>
          <div className="flex flex-wrap gap-3">
            {tools.map((tool) => (
              <div key={tool.name}>
                <NeumorphicChip glowCyan={tool.primary}>
                  {tool.primary && (
                    <span className="mr-2 text-base">✦</span>
                  )}
                  {tool.name}
                  {tool.primary && (
                    <span className="ml-2 text-[10px] uppercase tracking-wider opacity-70">
                      Primary
                    </span>
                  )}
                </NeumorphicChip>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
