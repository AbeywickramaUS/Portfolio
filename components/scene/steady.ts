import * as THREE from "three";

/* Helpers that keep the 3D scenes from getting in the way of scrolling. */

/** Lets the browser handle scrolling and paint between two pieces of setup work. */
export const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Loads a photo and decodes it off the main thread. Colours are left exactly as stored. */
export async function loadPhoto(url: string) {
  // An image element asks for the same format as the page did. A plain fetch can be sent a JPEG, which has no transparency.
  const image = new Image();
  image.src = url;
  await image.decode();
  const bitmap = await createImageBitmap(image, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const texture = new THREE.Texture(bitmap);
  texture.flipY = false;
  texture.colorSpace = THREE.NoColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Picks a drawing resolution, and lowers it when a device can't keep up. */
export function createResolution() {
  const start = Math.min(window.devicePixelRatio, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75);
  let average = 1 / 60;
  let slow = 0;
  return {
    ratio: start,
    /** Returns true when the resolution has just changed. */
    tick(delta: number) {
      average += (delta - average) * 0.08;
      slow = average > 1 / 42 ? slow + 1 : 0;
      if (slow < 40 || this.ratio <= 0.9) return false;
      this.ratio = Math.max(0.9, this.ratio * 0.8);
      average = 1 / 60;
      slow = 0;
      return true;
    },
  };
}
