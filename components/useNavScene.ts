"use client";

import { useEffect, useRef, useState } from "react";

/** Plays on first view, then replays when the matching navigation item is used. */
export function useNavScene(sectionId: string) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const pendingNavigation = useRef(false);
  const [playId, setPlayId] = useState(0);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const play = () => {
      pendingNavigation.current = false;
      played.current = true;
      setPlayId((current) => current + 1);
    };
    const visible = () => {
      const bounds = scene.getBoundingClientRect();
      return bounds.top < window.innerHeight * 0.85 && bounds.bottom > window.innerHeight * 0.15;
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && (!played.current || pendingNavigation.current)) play();
    }, { threshold: 0.15 });
    observer.observe(scene);

    const handleNavigation = (event: Event) => {
      if ((event as CustomEvent<{ section: string }>).detail?.section !== sectionId) return;
      pendingNavigation.current = true;
      if (visible()) play();
    };
    window.addEventListener("portfolio:navigate", handleNavigation);
    return () => {
      observer.disconnect();
      window.removeEventListener("portfolio:navigate", handleNavigation);
    };
  }, [sectionId]);

  return { sceneRef, playId };
}
