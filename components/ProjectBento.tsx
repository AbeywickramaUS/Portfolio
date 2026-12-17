"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import GlassCard from "./GlassCard";
import { portfolioProjects } from "@/data/projects";

export default function ProjectBento() {
  return (
    <section id="projects" className="section-padding relative z-10">
      <div className="mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }}>
          <h2 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl">Featured <span className="gradient-text">Projects</span></h2>
          <div className="mb-10 h-1 w-16 rounded-full bg-gradient-to-r from-neon-cyan to-neon-violet" />
        </motion.div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {portfolioProjects.map((project, index) => (
            <motion.div key={project.slug} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3) }}>
              <GlassCard hover={false} className="project-card h-full overflow-hidden" id={`project-${project.slug}`}>
                <div className="project-card-visual relative">
                  {project.image ? <Image src={project.image} alt={project.imageAlt || project.title} fill className={project.slug === "gifmira" || project.slug === "pos-system" ? `object-contain ${project.slug === "pos-system" ? "bg-[#f4f4f0]" : "bg-[#fff6ef]"}` : "object-cover"} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" /> : project.logo ? <Image src={project.logo} alt={`${project.title} logo`} width={128} height={128} className="project-card-logo" /> : <span className="project-card-monogram" aria-hidden="true">{project.title.split(" ").map((word) => word[0]).join("").slice(0, 3)}</span>}
                </div>
                <div className="project-card-content">
                  <span className="project-card-category">{project.category}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="project-card-skills">{project.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>
                  <Link className="project-card-link" href={`/projects/${project.slug}`}>View in browser <span aria-hidden="true">↗</span></Link>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
