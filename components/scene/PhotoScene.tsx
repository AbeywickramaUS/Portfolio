"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SceneControls, SceneMode } from "./createScene";
import { useMotion } from "./motion";
import { whenQuiet } from "./steady-idle";

const sizes = "(max-aspect-ratio: 4/3) 133vh, 100vw";

/**
 * The photo as two stacked images, with room for something between them. When motion is allowed and WebGL
 * is available, a Three.js scene loads and takes over; otherwise the images simply stay.
 */
export default function PhotoScene({ mode, alt, children }: { mode: SceneMode; alt: string; children?: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<HTMLImageElement>(null);
  const front = useRef<HTMLImageElement>(null);
  const controls = useRef<SceneControls | null>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [live, setLive] = useState(false);
  const playing = useMotion();
  const wanted = near && playing;
  const [started, setStarted] = useState(false);
  if (wanted && !started) setStarted(true);

  useEffect(() => {
    const element = frame.current!;
    const approach = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "80% 0px" });
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    // The night scene is built ahead of time, so arriving there never causes a pause.
    const cancelQuiet = whenQuiet(6500, () => setNear(true));
    approach.observe(element);
    watch.observe(element);
    return () => {
      cancelQuiet();
      approach.disconnect();
      watch.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!started) return;
    let cancelled = false;
    (async () => {
      try {
        const images = [sky.current!, front.current!];
        images.forEach((image) => (image.loading = "eager"));
        const [{ createScene }] = await Promise.all([import("./createScene"), document.fonts.ready, ...images.map((image) => image.decode())]);
        if (cancelled) return;
        // Reusing currentSrc means the scene shares the files the browser has already downloaded.
        const scene = await createScene({
          mode,
          canvas: canvas.current!,
          frame: frame.current!,
          stage: stage.current!,
          sky: images[0].currentSrc,
          front: images[1].currentSrc,
          name: stage.current!.querySelector<HTMLElement>(".name"),
          onReady: () => !cancelled && setLive(true),
        });
        if (cancelled) scene.dispose();
        else controls.current = scene;
      } catch {
        // No WebGL, or a file failed to load: the still photo is already on the page.
      }
    })();
    return () => {
      cancelled = true;
      controls.current?.dispose();
      controls.current = null;
    };
  }, [started, mode]);

  useEffect(() => {
    controls.current?.setRunning(live && visible && playing);
  });

  return (
    <div ref={frame} className={`scene scene-${mode}`} data-live={live || undefined}>
      <div ref={stage} className="stage">
        <Image ref={sky} src="/assets/profile/hero-sky.jpg" alt={alt} fill sizes={sizes} preload={mode === "dusk"} />
        {children}
        <Image ref={front} src="/assets/profile/hero-front.webp" alt="" fill sizes={sizes} preload={mode === "dusk"} />
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
