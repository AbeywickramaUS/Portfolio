"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { useMotion } from "./scene/motion";

/** Turns a mouse wheel's steps into one continuous movement. Touch screens keep their own native scrolling. */
export default function SmoothScroll() {
  const playing = useMotion();
  useEffect(() => {
    if (!playing || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    return () => lenis.destroy();
  }, [playing]);
  return null;
}
