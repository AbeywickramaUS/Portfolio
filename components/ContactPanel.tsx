"use client";

import { motion } from "framer-motion";
import GlassCard from "./GlassCard";

const contactLinks = [
  {
    label: "Phone",
    href: "tel:+94769961604",
    icon: <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.32.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z" />,
  },
  {
    label: "Email",
    href: "mailto:umeshashehani23@gmail.com",
    icon: <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/umesha-abeywickrama-759333218/",
    icon: <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />,
  },
  {
    label: "GitHub",
    href: "https://github.com/AbeywickramaUS",
    icon: <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />,
  },
];

export default function ContactPanel() {
  return (
    <section id="contact" className="section-padding relative z-10">
      <div className="mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl">
            Get in <span className="gradient-text">Touch</span>
          </h2>
          <div className="mx-auto mb-6 h-1 w-16 rounded-full bg-gradient-to-r from-neon-cyan to-neon-violet" />
          <p className="mx-auto mb-10 max-w-xl text-lg text-text-secondary">
            Have a project or an opportunity to discuss? I&apos;d be glad to connect.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <GlassCard className="contact-card p-8 md:p-10">
            <div className="contact-icon-row" aria-label="Contact options">
              {contactLinks.map(({ label, href, icon }) => (
                <div className="contact-icon-item" key={label}>
                  <a
                    href={href}
                    aria-label={label === "Email" ? "Email Umesha" : label === "Phone" ? "Call Umesha" : `Open Umesha's ${label} profile`}
                    target={label === "Email" || label === "Phone" ? undefined : "_blank"}
                    rel={label === "Email" || label === "Phone" ? undefined : "noopener noreferrer"}
                    className="contact-icon-link"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">{icon}</svg>
                  </a>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <a
              href="/assets/Umesha_Abeywickrama_CV.pdf"
              download="Umesha_Abeywickrama_CV.pdf"
              type="application/pdf"
              aria-label="Download Umesha Abeywickrama's résumé as a PDF"
              className="resume-feature"
            >
              <span className="resume-feature-document" aria-hidden="true">
                <svg viewBox="0 0 40 48" fill="none">
                  <path d="M8 2h17l9 9v35H8V2Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M25 2v10h9M14 21h14M14 27h14M14 33h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
              <span className="resume-feature-copy">
                <span className="resume-feature-eyebrow">RESUME · PDF</span>
                <strong>A closer look at my work</strong>
                <span className="resume-feature-action">Download my résumé</span>
              </span>
              <span className="resume-feature-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v12m-5-5 5 5 5-5M5 20h14" />
                </svg>
              </span>
            </a>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  );
}
