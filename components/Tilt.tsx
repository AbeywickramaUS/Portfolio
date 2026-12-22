"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { useMotion } from "./scene/motion";

/** Turns its content slightly towards the cursor. The angles are read by `.tilt` in globals.css. */
export default function Tilt({ children }: { children: ReactNode }) {
  const element = useRef<HTMLDivElement>(null);
  const playing = useMotion();

  function move(event: PointerEvent) {
    if (!playing || event.pointerType === "touch") return;
    const box = element.current!.getBoundingClientRect();
    element.current!.style.setProperty("--tilt-x", String((event.clientX - box.left) / box.width - 0.5));
    element.current!.style.setProperty("--tilt-y", String((event.clientY - box.top) / box.height - 0.5));
  }
  function rest() {
    element.current!.style.setProperty("--tilt-x", "0");
    element.current!.style.setProperty("--tilt-y", "0");
  }

  return (
    <div ref={element} className="tilt" onPointerMove={move} onPointerLeave={rest}>
      {children}
    </div>
  );
}
