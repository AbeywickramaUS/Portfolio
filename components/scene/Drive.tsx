"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DriveControls } from "./createDrive";
import { useMotion } from "./motion";
import { whenQuiet } from "./steady-idle";

export type Stop = { sign: string; content: ReactNode };

/**
 * Experience as a drive: the section is tall, the view inside it sticks, and scrolling moves the car from sign
 * to sign. Without motion or WebGL the stops are an ordinary list.
 */
export default function Drive({ stops }: { stops: Stop[] }) {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<DriveControls | null>(null);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const playing = useMotion();
  const driving = playing && !failed;

  useEffect(() => {
    const approach = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "120% 0px" });
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    // Built ahead of time, so arriving here never causes a pause.
    const cancelQuiet = whenQuiet(4200, () => setNear(true));
    approach.observe(track.current!);
    watch.observe(track.current!);
    return () => {
      cancelQuiet();
      approach.disconnect();
      watch.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!driving || !near) return;
    let cancelled = false;
    (async () => {
      try {
        // The signs are drawn on a canvas, which will not wait for the typeface by itself.
        const font = `700 250px ${getComputedStyle(track.current!).fontFamily}`;
        const [{ createDrive }] = await Promise.all([import("./createDrive"), document.fonts.load(font, "Now 2024")]);
        if (cancelled) return;
        const drive = await createDrive({
          canvas: canvas.current!,
          track: track.current!,
          signs: stops.map((stop) => stop.sign),
          onStop: setActive,
          onReady: () => !cancelled && setReady(true),
        });
        if (cancelled) drive.dispose();
        else controls.current = drive;
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      controls.current?.dispose();
      controls.current = null;
      setReady(false);
    };
  }, [driving, near, stops]);

  useEffect(() => {
    controls.current?.setRunning(ready && visible);
  });

  return (
    <div ref={track} className={`drive ${driving ? "is-driving" : ""}`}>
      <div className="drive-view">
        {driving && <canvas ref={canvas} aria-hidden="true" />}
        <ol className="drive-stops">
          {stops.map((stop, index) => (
            <li key={stop.sign} className={driving && index !== active ? "is-away" : undefined}>
              {stop.content}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
