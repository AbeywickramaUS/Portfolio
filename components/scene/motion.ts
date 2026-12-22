import { useSyncExternalStore } from "react";

/* One switch for everything that moves by itself. It starts off for people who ask for less motion. */

const query = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();
let choice: boolean | null = null;

const playing = () => choice ?? !window.matchMedia(query).matches;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  listeners.add(onChange);
  media.addEventListener("change", onChange);
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onChange);
  };
}

export function useMotion() {
  return useSyncExternalStore(subscribe, playing, () => false);
}

export function toggleMotion() {
  choice = !playing();
  // Looping CSS animations read this.
  document.documentElement.dataset.motion = choice ? "on" : "off";
  listeners.forEach((listener) => listener());
}
