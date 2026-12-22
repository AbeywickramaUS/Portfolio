"use client";

import { toggleMotion, useMotion } from "./motion";

export default function MotionToggle() {
  const playing = useMotion();
  return (
    <button type="button" className="motion-toggle" onClick={toggleMotion}>
      {playing ? "Pause motion" : "Play motion"}
    </button>
  );
}
