"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Work" },
  { href: "#gallery", label: "Gallery" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export default function Navbar() {
  const reduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("about");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      // Determine active section
      const sections = navLinks.map((l) => l.href.replace("#", ""));
      let nextSection = sections[0];
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) {
            nextSection = sections[i];
            break;
          }
        }
      }
      setActiveSection((current) => current === nextSection ? current : nextSection);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (href: string) => {
    setIsOpen(false);
    if (navLinks.some((link) => link.href === href)) setActiveSection(href.slice(1));
    if (href === "#projects" || href === "#experience") {
      window.dispatchEvent(new CustomEvent("portfolio:navigate", { detail: { section: href.slice(1) } }));
    }
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <motion.nav
      initial={reduceMotion ? false : { y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "glass py-3" : "py-5"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
          }}
          className="flex shrink-0 flex-col font-[family-name:var(--font-display)] leading-none"
          aria-label="Umesha Shehani, Software Developer. Back to top"
        >
          <span className="text-sm font-bold tracking-[0.17em] text-text-primary sm:text-base">UMESHA SHEHANI</span>
          <span className="mt-1 text-[9px] font-semibold tracking-[0.28em] text-neon-cyan sm:text-[10px]">SOFTWARE DEVELOPER</span>
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-4 lg:gap-6">
          {navLinks.map((link, index) => (
            <button
              key={link.href}
              onClick={() => handleLinkClick(link.href)}
              aria-current={activeSection === link.href.slice(1) ? "location" : undefined}
              className={`living-index-nav-link text-sm font-medium transition-all duration-200 relative ${
                activeSection === link.href.replace("#", "")
                  ? "text-neon-cyan glow-text-cyan"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {link.label}
              {activeSection === link.href.replace("#", "") && (
                <>
                  <span key={link.href} className="living-index-nav-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <motion.span
                    layoutId="activeSection"
                    className="living-index-nav-rule"
                    aria-hidden="true"
                    transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeInOut" }}
                  />
                </>
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleLinkClick("#explore-my-work")}
          className="hidden min-h-10 shrink-0 items-center gap-2.5 rounded-full border border-neon-cyan/45 bg-neon-cyan/5 px-3.5 text-xs font-semibold text-text-primary transition-colors hover:border-neon-cyan hover:bg-neon-cyan/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-cyan lg:inline-flex"
        >
          <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-neon-cyan/15" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-neon-cyan" /></span>
          Open to opportunities
        </button>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-text-primary p-2"
            aria-label="Toggle mobile menu"
            aria-expanded={isOpen}
          >
            <div className="w-6 h-5 flex flex-col justify-between">
              <span
                className={`h-0.5 bg-neon-cyan rounded transition-all duration-300 ${
                  isOpen ? "rotate-45 translate-y-2" : ""
                }`}
              />
              <span
                className={`h-0.5 bg-neon-cyan rounded transition-all duration-300 ${
                  isOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`h-0.5 bg-neon-cyan rounded transition-all duration-300 ${
                  isOpen ? "-rotate-45 -translate-y-2" : ""
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            className="md:hidden glass mt-2 mx-4 rounded-xl overflow-hidden"
          >
            <div className="flex flex-col py-4">
              {navLinks.map((link, i) => (
                <motion.button
                  key={link.href}
                  initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reduceMotion ? 0 : i * 0.035, duration: reduceMotion ? 0 : 0.18 }}
                  onClick={() => handleLinkClick(link.href)}
                  aria-current={activeSection === link.href.slice(1) ? "location" : undefined}
                  className={`living-index-mobile-link relative px-6 py-3 text-left text-sm font-medium transition-colors ${
                    activeSection === link.href.replace("#", "")
                      ? "text-neon-cyan"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {link.label}
                  {activeSection === link.href.slice(1) && <span className="living-index-mobile-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>}
                </motion.button>
              ))}
              <button type="button" onClick={() => handleLinkClick("#explore-my-work")} className="mx-6 mt-3 flex min-h-11 items-center gap-2.5 rounded-full border border-neon-cyan/45 px-4 text-left text-sm font-semibold text-text-primary">
                <span className="h-2 w-2 rounded-full bg-neon-cyan" aria-hidden="true" />
                Open to opportunities
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
