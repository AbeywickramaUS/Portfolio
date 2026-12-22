"use client";

import type { FocusEvent, ReactNode } from "react";

/** Holds one project. Keyboard focus jumps to where its animation has finished, so no link is reached while hidden. */
export default function WorldFrame({ slug, children }: { slug: string; children: ReactNode }) {
  function reveal(event: FocusEvent<HTMLElement>) {
    const frame = event.currentTarget;
    const pinned = getComputedStyle(frame.firstElementChild!).position === "sticky";
    if (!pinned || !event.target.matches(":focus-visible")) return;
    const box = frame.getBoundingClientRect();
    window.scrollTo({ top: box.top + window.scrollY + (box.height - window.innerHeight) * 0.85, behavior: "instant" });
  }
  return <article className={`world world-${slug}`} onFocus={reveal}>{children}</article>;
}
