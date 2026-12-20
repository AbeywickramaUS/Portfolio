"use client";

import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import Image from "next/image";
import { useEntranceOnce } from "./useEntranceOnce";

const MIN_SPLIT = 2;
const MAX_SPLIT = 98;

export default function AboutSection() {
  const sectionRef = useEntranceOnce();
  const stageRef = useRef<HTMLDivElement>(null);
  const lastSplit = useRef(50);
  const [split, setSplit] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [revealedSide, setRevealedSide] = useState<"photo" | "story" | null>(null);
  const movingBlur = Math.min(6, Math.max(2, Math.abs(split - 50) * 0.45));

  const moveToPointer = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, next));
    if (clamped !== lastSplit.current) {
      setRevealedSide(clamped > lastSplit.current ? "photo" : "story");
      lastSplit.current = clamped;
      setSplit(clamped);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    moveToPointer(event.clientX);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      moveToPointer(event.clientX);
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  const onSliderKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next = split;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next += 4;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next -= 4;
    else if (event.key === "Home") next = MIN_SPLIT;
    else if (event.key === "End") next = MAX_SPLIT;
    else return;
    event.preventDefault();
    const clamped = Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, next));
    setRevealedSide(clamped > split ? "photo" : "story");
    lastSplit.current = clamped;
    setSplit(clamped);
  };

  return (
    <section ref={sectionRef} id="about" className="about-section section-padding relative z-10 pt-28 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <div
          ref={stageRef}
          className={`about-curtain ${dragging ? "about-curtain-dragging" : ""}`}
          data-reveal={revealedSide ?? undefined}
          style={{ "--curtain-position": `${split}%`, "--moving-blur": `${movingBlur}px` } as CSSProperties}
        >
          <div className="about-curtain-photo">
            <Image
              src="/assets/profile/profile photo.jpg"
              alt="Umesha Shehani Abeywickrama"
              fill
              priority
              className="object-contain object-center"
              sizes="(max-width: 1023px) 100vw, 60vw"
            />
            <div className="about-photo-shade" />
            <p className="about-photo-caption">Umesha Shehani Abeywickrama</p>
          </div>

          <div className="about-curtain-story">
            <div className="about-story-content">
              <div className="about-story-kicker"><span>About</span><i aria-hidden="true" /></div>
              <h1 className="about-story-title"><span>Umesha Shehani</span> <em>Abeywickrama</em></h1>
              <p className="about-story-role">Web &amp; Mobile Developer</p>
              <p className="about-story-lead">Thoughtful design. Reliable code.</p>
              <div className="about-story-copy">
                <p>
                  I’m Umesha Shehani Abeywickrama, an Information Technology undergraduate and software developer based in Matara, Sri Lanka. I value thoughtful design, reliable code, and the small details that make an application easier to use.
                </p>
                <p>
                  My strengths span web and mobile development, API integration, databases, testing, and debugging. I enjoy solving problems, learning new tools, and working with others to turn ideas into useful software. I bring curiosity, attention to detail, and a commitment to improving with every project.
                </p>
              </div>
              <div className="about-story-facts" aria-label="Quick details">
                <div><span>Focus</span><strong>Web &amp; mobile</strong></div>
                <div><span>Strengths</span><strong>APIs · Databases · Testing</strong></div>
                <div><span>Based in</span><strong>Matara, Sri Lanka</strong></div>
              </div>
            </div>
          </div>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Reveal more portrait or biography"
            aria-orientation="horizontal"
            aria-valuemin={MIN_SPLIT}
            aria-valuemax={MAX_SPLIT}
            aria-valuenow={Math.round(split)}
            aria-valuetext={`${Math.round(split)} percent portrait, ${Math.round(100 - split)} percent biography`}
            className="about-curtain-handle"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onSliderKeyDown}
          >
            <span className="about-curtain-grip" aria-hidden="true">
              <svg className="about-grip-trace" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" /></svg>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 7-5 5 5 5M15 7l5 5-5-5" />
              </svg>
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-5">
          <div className="flex flex-wrap gap-3">
            <a href="#projects" className="about-action about-action-primary inline-flex min-h-11 items-center rounded-xl bg-neon-cyan px-5 py-2 font-semibold text-bg-base transition-colors hover:bg-text-primary">
              View projects
            </a>
            <a href="#contact" className="about-action inline-flex min-h-11 items-center rounded-xl border border-neon-cyan/40 px-5 py-2 font-semibold text-neon-cyan transition-colors hover:border-neon-cyan hover:bg-neon-cyan/10">
              Contact me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
