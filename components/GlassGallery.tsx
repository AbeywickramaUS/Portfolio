"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEntranceOnce } from "./useEntranceOnce";

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: string;
  liveUrl?: string;
}

const galleryItems: GalleryItem[] = [
  {
    id: "selling-price-calculator",
    src: "/assets/projects/showcase/selling-price-calculator.webp",
    alt: "Selling Price Calculator live web application",
    title: "Selling Price Calculator",
    category: "Web App",
    liveUrl: "https://selling-price-calculator-delta.vercel.app/",
  },
  {
    id: "gifmira",
    src: "/assets/projects/showcase/gifmira.png",
    alt: "GifMira live web application",
    title: "GifMira",
    category: "Web App",
    liveUrl: "https://gifmira.vercel.app/",
  },
];

export default function GlassGallery() {
  const reduceMotion = useReducedMotion();
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [activeTouchFrame, setActiveTouchFrame] = useState<string | null>(null);
  const sectionRef = useEntranceOnce();

  return (
    <section ref={sectionRef} id="gallery" className="section-padding relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div>
          <p className="editorial-eyebrow">03 <span>/</span> LIVE PROJECTS</p>
          <h2 className="text-3xl sm:text-4xl font-bold font-[family-name:var(--font-display)] mb-2">
            Project <span className="gradient-text">Gallery</span>
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-neon-cyan to-neon-violet rounded-full mb-6" />
          <p className="text-text-secondary text-base mb-8 max-w-xl">
            Explore screenshots and open live web projects.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="gallery-entrance-frame"
                data-touch-active={activeTouchFrame === item.id}
              >
                <div className="group relative w-full rounded-2xl overflow-hidden">
                  {/* Glass card wrapper */}
                  <div className="glass rounded-2xl overflow-hidden transition-all duration-400 group-hover:border-neon-cyan/30 group-hover:shadow-[0_0_30px_rgba(57,198,214,0.12)]">
                    {/* Image */}
                    <div className="relative w-full aspect-video overflow-hidden">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        className="gallery-frame-image object-contain bg-bg-elevated p-2"
                        sizes="(max-width: 640px) 100vw, 50vw"
                      />

                      <button type="button" onClick={() => setSelectedItem(item)} onPointerUp={(event) => { if (event.pointerType === "touch") setActiveTouchFrame(item.id); }} className="absolute inset-0 z-10 w-full" aria-label={`View ${item.title} full screen`} />

                      {/* Hover glass overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-bg-base/90 via-bg-base/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                        <div>
                          <p className="text-text-primary font-semibold text-base font-[family-name:var(--font-display)]">
                            {item.title}
                          </p>
                          <p className="text-neon-cyan text-xs mt-1">
                            {item.category}
                          </p>
                        </div>

                        {/* Expand icon */}
                        <div className="ml-auto w-9 h-9 rounded-full glass flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-neon-cyan"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Bottom info bar */}
                    <div className="gallery-frame-caption px-4 py-3 flex items-center justify-between">
                      <span className="text-text-primary text-sm font-medium truncate">
                        {item.title}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full border border-neon-cyan/20 text-neon-cyan/70 bg-neon-cyan/5 shrink-0 ml-2">
                        {item.category}
                      </span>
                    </div>
                    {item.liveUrl && <a href={item.liveUrl} target="_blank" rel="noopener noreferrer" className="gallery-live-link">View in browser <span aria-hidden="true">↗</span></a>}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* ─── Lightbox Modal ─── */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedItem(null)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-bg-base/85 backdrop-blur-xl" />

            {/* Content */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
              className="relative max-w-5xl w-full glass rounded-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full glass flex items-center justify-center text-text-secondary hover:text-neon-cyan transition-colors duration-200"
                aria-label="Close lightbox"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              {/* Image */}
              <div className="relative w-full aspect-video">
                <Image
                  src={selectedItem.src}
                  alt={selectedItem.alt}
                  fill
                  className="object-contain bg-bg-base"
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  priority
                />
              </div>

              {/* Info bar */}
              <div className="px-6 py-4 flex items-center justify-between border-t border-neon-cyan/10">
                <div>
                  <h3 className="text-text-primary font-semibold text-lg font-[family-name:var(--font-display)]">
                    {selectedItem.title}
                  </h3>
                  <p className="text-text-secondary text-sm mt-0.5">
                    {selectedItem.alt}
                  </p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full border border-neon-violet/25 text-neon-violet bg-neon-violet/5 shrink-0 ml-4">
                  {selectedItem.category}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
