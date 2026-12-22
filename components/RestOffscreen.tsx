"use client";

import { useEffect } from "react";

/** Pauses looping decorations while their section is off screen, so they don't slow down the part being read. */
export default function RestOffscreen({ selector }: { selector: string }) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute("data-resting", !entry.isIntersecting)),
      { rootMargin: "10% 0px" },
    );
    document.querySelectorAll(selector).forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [selector]);
  return null;
}
