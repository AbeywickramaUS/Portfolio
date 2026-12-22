import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { breathe, createResolution, loadPhoto } from "./steady";
import nameGlyphs from "./name-glyphs.json";
import talkGlyphs from "./talk-glyphs.json";

/*
 * One photo, split into a sky and a foreground (Umesha, the car, the hills and a palm), stood up in depth.
 * At rest every layer lines up exactly with the flat images underneath, so the canvas can fade in over them.
 * World units are CSS pixels at z = 0, with the origin in the middle of the canvas.
 *
 *   dusk  the hero: clouds drift, and the name becomes solid letters between sky and foreground
 *   night the footer: the same place after dark, with stars, fireflies, the tail lights on and lit letters
 */

export type SceneMode = "dusk" | "night";
export type SceneControls = { setRunning(running: boolean): void; dispose(): void };

type Options = {
  mode: SceneMode;
  canvas: HTMLCanvasElement;
  /** The element the canvas fills. */
  frame: HTMLElement;
  /** The 4:3 photo box inside the frame. */
  stage: HTMLElement;
  sky: string;
  front: string;
  /** The flat heading that the letters take over from. */
  name?: HTMLElement | null;
  onReady(): void;
};

const DISTANCE = 1500;
const SKY_Z = -700;
const NAME_Z = -260;

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const nightGrade = /* glsl */ `
  vec3 grade(vec3 c, float night) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    vec3 dark = mix(vec3(l), c, 0.55) * vec3(0.38, 0.41, 0.68);
    return mix(c, dark, night);
  }
`;

const skyFragment = /* glsl */ `
  uniform sampler2D map;
  uniform float time;
  uniform float night;
  uniform vec3 deep;
  varying vec2 vUv;
  ${nightGrade}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    // Only the open sky moves; the trees on the right are part of this layer and stay put.
    float open = 1.0 - smoothstep(0.58, 0.72, vUv.x);
    vec2 drift = vec2(noise(vUv * vec2(4.0, 7.0) + vec2(time * 0.09, 0.0)), noise(vUv * vec2(5.0, 6.0) + vec2(7.0 + time * 0.07, time * 0.03))) - 0.5;
    vec3 c = texture2D(map, vUv + drift * vec2(0.075, 0.03) * open).rgb;
    float haze = noise(vUv * vec2(3.0, 9.0) + vec2(time * 0.12, 3.0)) * noise(vUv * vec2(7.0, 14.0) + vec2(time * 0.17, 0.0));
    c += vec3(0.16, 0.11, 0.09) * (haze - 0.22) * open * (1.0 - night);
    c = grade(c, night);
    // After dark the sky dissolves into the footer's own colour.
    float fade = smoothstep(0.44, 0.74, vUv.y);
    vec3 dusk = mix(c * 0.75 + vec3(0.12, 0.03, 0.05), deep, fade);
    gl_FragColor = vec4(mix(c, dusk, night), 1.0);
  }
`;

const frontFragment = /* glsl */ `
  uniform sampler2D map;
  uniform float time;
  uniform float night;
  uniform float lamps;
  varying vec2 vUv;
  ${nightGrade}
  float box(vec2 p, vec2 a, vec2 b) {
    vec2 s = smoothstep(a - 0.004, a + 0.004, p) * (1.0 - smoothstep(b - 0.004, b + 0.004, p));
    return s.x * s.y;
  }
  void main() {
    vec2 uv = vUv;
    // The palm stands clear of everything else, so its crown can sway on its own.
    float palm = smoothstep(0.345, 0.365, uv.x) * (1.0 - smoothstep(0.585, 0.605, uv.x)) * smoothstep(0.735, 1.0, uv.y);
    uv.x += palm * (sin(time * 0.9 + uv.y * 5.0) * 0.011 + sin(time * 2.1 + uv.x * 60.0) * 0.0018);
    uv.y += palm * sin(time * 1.3 + uv.x * 34.0) * 0.004;
    vec4 t = texture2D(map, uv);
    vec3 c = grade(t.rgb, night);
    vec2 p = vec2(uv.x, 1.0 - uv.y);
    float lens = box(p, vec2(0.424, 0.622), vec2(0.454, 0.728)) + box(p, vec2(0.782, 0.605), vec2(0.985, 0.730));
    float red = smoothstep(0.10, 0.34, t.r - max(t.b, t.g * 0.8));
    c = mix(c, t.rgb * vec3(1.55, 0.72, 0.62) + vec3(0.22, 0.01, 0.0), lens * red * lamps);
    gl_FragColor = vec4(c, mix(t.a, smoothstep(0.35, 1.0, t.a), night));
  }
`;

function glowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(255,255,255,.42)");
  gradient.addColorStop(0.6, "rgba(255,255,255,.09)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/** Small points of light that twinkle or wander entirely on the GPU. */
function lights(count: number, wander: number, color: string, place: (random: () => number) => [number, number]) {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const position = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const size = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const [x, y] = place(random);
    position.set([x, y, 0], i * 3);
    phase[i] = random() * 6.283;
    size[i] = 0.5 + random() ** 3 * 1.2;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("phase", new THREE.BufferAttribute(phase, 1));
  geometry.setAttribute("size", new THREE.BufferAttribute(size, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, amount: { value: 0 }, pixel: { value: 1 }, wander: { value: wander }, color: { value: new THREE.Color(color).convertLinearToSRGB() } },
    vertexShader: /* glsl */ `
      attribute float phase;
      attribute float size;
      uniform float time, pixel, wander;
      varying float vLight;
      void main() {
        vec3 p = position;
        p.x += sin(time * 0.5 + phase * 3.0) * wander;
        p.y += sin(time * 0.7 + phase * 5.0) * wander * 0.6;
        float beat = 0.5 + 0.5 * sin(time * (0.6 + fract(phase) * 0.9) + phase);
        vLight = wander > 0.0 ? beat * beat : 0.55 + 0.45 * beat;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * pixel * (wander > 0.0 ? 13.0 : 4.6);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float amount;
      varying float vLight;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(color, pow(max(0.0, 1.0 - d), 2.2) * vLight * amount);
      }
    `,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return points as THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
}

type Letter = { pivot: THREE.Group; x: number; spin: number; turn: number; lift: number };

/** Builds the letters in ems: x from the start of the word, y from the baseline. */
async function buildLetters(glyphs: typeof nameGlyphs, material: THREE.Material) {
  const loader = new SVGLoader();
  const em = glyphs.unitsPerEm;
  const tracking = -0.045 * em;
  const group = new THREE.Group();
  const letters: Letter[] = [];
  let x = 0;
  for (const glyph of glyphs.letters) {
    if (!glyph.path) {
      x += glyph.advance + tracking;
      continue;
    }
    await breathe();
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${glyph.path}"/></svg>`);
    const shapes = paths.flatMap((path) => path.toShapes());
    const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 150, curveSegments: 8, bevelEnabled: true, bevelThickness: 12, bevelSize: 9, bevelOffset: -9, bevelSegments: 4 });
    geometry.translate(-glyph.advance / 2, -260, -162);
    const pivot = new THREE.Group();
    const centre = x + glyph.advance / 2;
    pivot.position.set(centre / em, 260 / em, 0);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 2;
    pivot.add(mesh);
    pivot.scale.setScalar(1 / em);
    group.add(pivot);
    letters.push({ pivot, x: centre / em, spin: 0, turn: 0, lift: 0 });
    x += glyph.advance + tracking;
  }
  return { group, letters, width: x / em };
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export async function createScene({ mode, canvas, frame, stage, sky, front, name, onReady }: Options): Promise<SceneControls> {
  const night = mode === "night";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const deep = new THREE.Color("#1c2145");
  renderer.setClearColor(night ? deep : new THREE.Color("#dfe5ef"));

  let textures: THREE.Texture[];
  try {
    textures = await Promise.all([loadPhoto(sky), loadPhoto(front)]);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  for (const texture of textures) {
    renderer.initTexture(texture);
    await breathe();
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 100, 6000);
  const time = { value: 0 };
  const darkness = { value: night ? 1 : 0 };
  const lamps = { value: 0 };

  const plane = new THREE.PlaneGeometry(1, 1);
  const skyMesh = new THREE.Mesh(plane, new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: skyFragment, depthWrite: false, uniforms: { map: { value: textures[0] }, time, night: darkness, deep: { value: deep.clone().convertLinearToSRGB() } } }));
  const frontMesh = new THREE.Mesh(plane, new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: frontFragment, transparent: true, depthTest: false, depthWrite: false, uniforms: { map: { value: textures[1] }, time, night: darkness, lamps } }));
  skyMesh.renderOrder = 0;
  frontMesh.renderOrder = 3;
  scene.add(skyMesh, frontMesh);

  const glyphs = night ? talkGlyphs : nameGlyphs;
  let word: Awaited<ReturnType<typeof buildLetters>> | null = null;
  const letterMaterial = new THREE.MeshStandardMaterial({ color: "#ff5f38", roughness: 0.42, metalness: 0.05, emissive: "#ff4a22", emissiveIntensity: 0, transparent: night });
  if (name) {
    word = await buildLetters(glyphs, letterMaterial);
    word.group.renderOrder = 2;
    scene.add(word.group);
    // Warm light from the break in the clouds on the left, cool light from the open sky.
    scene.add(new THREE.HemisphereLight("#eef2ff", "#a04a5a", night ? 0.7 : 2.1));
    const sun = new THREE.DirectionalLight(night ? "#aab4ff" : "#ffe2bd", night ? 0.8 : 2.3);
    sun.position.set(-700, 320, 900);
    scene.add(sun);
  }

  // A flock crosses the sky behind the name.
  const birds: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  if (!night) {
    const ink = new THREE.MeshBasicMaterial({ color: "#2d3052", side: THREE.DoubleSide });
    for (let i = 0; i < 11; i++) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, -1, 0, 0.25, -0.12, 0, -0.35, 0, 0, 0, 1, 0, 0.25, 0.12, 0, -0.35], 3));
      const bird = new THREE.Mesh(geometry, ink);
      bird.renderOrder = 1;
      birds.push(bird);
      scene.add(bird);
    }
  }
  function flyBirds() {
    const cycle = ((time.value + 1) % 26) / 15;
    birds.forEach((bird, index) => {
      const row = Math.ceil(index / 2) * (index % 2 ? 1 : -1);
      const beat = Math.sin(time.value * (7 + (index % 3)) + index * 1.7);
      const positions = bird.geometry.attributes.position;
      positions.setY(1, beat * 0.55);
      positions.setY(4, beat * 0.55);
      positions.needsUpdate = true;
      const size = Math.max(9, width * 0.0095) * (0.8 + (index % 4) * 0.12);
      bird.scale.setScalar(size);
      bird.rotation.set(0.75, -0.9, 0);
      bird.position.set((cycle * 1.5 - 0.8) * width - Math.abs(row) * size * 2.6, height * (0.02 + cycle * 0.3) + row * size * 1.5 + beat * -2, -430);
    });
  }

  const glow = night ? glowTexture() : null;
  const flares: { sprite: THREE.Sprite; u: number; v: number; size: number }[] = [];
  let stars: ReturnType<typeof lights> | null = null;
  let fireflies: ReturnType<typeof lights> | null = null;
  if (night) {
    for (const [u, v, size] of [[0.446, 0.665, 0.2], [0.82, 0.655, 0.2], [0.915, 0.66, 0.32]]) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#ff2a14", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false }));
      sprite.renderOrder = 4;
      flares.push({ sprite, u, v, size });
      scene.add(sprite);
    }
    stars = lights(260, 0, "#dfe4ff", (random) => [random() - 0.5, 0.5 - random() ** 1.25 * 0.86]);
    stars.renderOrder = 1;
    fireflies = lights(34, 0.02, "#ffd36b", (random) => [random() * 0.41, -0.62 - random() * 0.24]);
    fireflies.renderOrder = 5;
    scene.add(stars, fireflies);
  }

  await breathe();
  const resolution = createResolution();
  let width = 1;
  let height = 1;
  let photo = { x: 0, y: 0, w: 1, h: 1 };
  let fontSize = 1;
  let baseline = 0;

  function layout() {
    width = frame.clientWidth;
    height = frame.clientHeight;
    const ratio = resolution.ratio;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 2 / DISTANCE));
    camera.updateProjectionMatrix();

    photo = { x: stage.offsetLeft, y: stage.offsetTop, w: stage.offsetWidth, h: stage.offsetHeight };
    const cx = photo.x + photo.w / 2 - width / 2;
    const cy = height / 2 - (photo.y + photo.h / 2);
    const back = (DISTANCE - SKY_Z) / DISTANCE;
    skyMesh.position.set(cx * back, cy * back, SKY_Z);
    skyMesh.scale.set(photo.w * back, photo.h * back, 1);
    frontMesh.position.set(cx, cy, 0);
    frontMesh.scale.set(photo.w, photo.h, 1);

    if (word && name) {
      const depth = (DISTANCE - NAME_Z) / DISTANCE;
      fontSize = parseFloat(getComputedStyle(name).fontSize);
      const em = glyphs.unitsPerEm;
      const fromTop = (1 - (glyphs.ascent - glyphs.descent) / em) / 2 + glyphs.ascent / em;
      baseline = (height / 2 - (photo.y + name.offsetTop + fromTop * fontSize)) * depth;
      const left = photo.x + name.offsetLeft + (name.offsetWidth - word.width * fontSize) / 2 - width / 2;
      word.group.position.set(left * depth, baseline, NAME_Z);
      word.group.scale.setScalar(fontSize * depth);
    }
    for (const { sprite, u, v, size } of flares) {
      sprite.position.set(photo.x + u * photo.w - width / 2, height / 2 - photo.y - v * photo.h, 2);
      sprite.scale.setScalar(size * photo.w);
    }
    if (stars) {
      stars.scale.set(width, height, 1);
      stars.material.uniforms.pixel.value = ratio;
    }
    if (fireflies) {
      fireflies.position.set(photo.x - width / 2, height / 2 - photo.y, 1);
      fireflies.scale.set(photo.w, photo.h, 1);
      fireflies.material.uniforms.pixel.value = ratio;
    }
  }

  const pointer = { x: 0, y: 0, inside: false };
  const view = { x: 0, y: 0 };
  let started = 0;
  // The night letters wait until the footer is properly in view.
  let clock = 0;
  let last = 0;
  let frameId = 0;
  let running = false;

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const box = frame.getBoundingClientRect();
    pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    pointer.y = 1 - ((event.clientY - box.top) / box.height) * 2;
    pointer.inside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
  }

  const raycaster = new THREE.Raycaster();
  function onClick(event: MouseEvent) {
    if (!word) return;
    const box = frame.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
    const hit = raycaster.intersectObject(word.group, true)[0];
    const letter = hit && word.letters.find(({ pivot }) => pivot === hit.object.parent);
    if (letter) letter.spin += Math.PI * 2;
  }

  function draw(now: number) {
    const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (running && resolution.tick(delta)) layout();
    started += delta;
    time.value += delta;
    const box = frame.getBoundingClientRect();
    const follow = 1 - Math.exp(-delta * 4);
    // Touch screens have no cursor, so the view breathes slightly by itself.
    const idleX = pointer.inside ? 0 : Math.sin(time.value * 0.35) * 0.35;
    view.x += ((pointer.inside ? pointer.x : idleX) - view.x) * follow;
    view.y += ((pointer.inside ? pointer.y : 0) - view.y) * follow;

    // The hero opens close to the clouds and pulls back to reveal the whole view.
    const arrive = night ? 1 : ease((started - 0.15) / 2.6);
    const push = night ? 0.035 : 0.045 * arrive + 0.34 * (1 - arrive) * smooth(0.12, 0.9, started);
    camera.position.set(view.x * 62, view.y * 24 + (1 - arrive) * smooth(0.12, 0.9, started) * 60, DISTANCE * (1 - push));
    camera.lookAt(0, (1 - arrive) * smooth(0.12, 0.9, started) * height * 0.09, 0);

    if (!night) clock = started;
    if (night) {
      const seen = (window.innerHeight - box.top) / box.height;
      if (seen > 0.5) clock += delta;
      const buzz = clock < 2.4 && Math.sin(clock * 31) + Math.sin(clock * 17) < -0.2 ? 0.25 : 1;
      letterMaterial.emissiveIntensity = smooth(0.3, 1.6, clock) * buzz * 0.7;
      const on = seen > 0.72 ? 1 : 0;
      // The lamps catch with a flicker, then settle.
      lamps.value += (on - lamps.value) * (1 - Math.exp(-delta * (on ? 5 : 9)));
      const flicker = lamps.value > 0.05 && lamps.value < 0.75 ? 0.55 + 0.45 * Math.sign(Math.sin(time.value * 46)) : 1;
      for (const { sprite } of flares) sprite.material.opacity = lamps.value * flicker * 0.62;
      stars!.material.uniforms.time.value = time.value;
      stars!.material.uniforms.amount.value = smooth(0.2, 0.6, seen);
      stars!.position.set(view.x * -14, view.y * -8, 0);
      fireflies!.material.uniforms.time.value = time.value;
      fireflies!.material.uniforms.amount.value = smooth(0.6, 0.9, seen);
    }

    if (!night) flyBirds();

    if (word) {
      const gone = night ? 0 : Math.max(0, -box.top) / box.height;
      word.group.position.y = baseline - gone * height * 0.62;
      word.letters.forEach((letter, index) => {
        // Starts as the flat heading, then gains depth in a wave from left to right.
        const own = Math.min(1, Math.max(0, (clock - 0.2 - index * 0.13) / 1.5));
        const grow = ease(own * 1.6);
        const wave = Math.sin(Math.PI * Math.min(1, own * 1.25));
        const flip = (1 - ease(own)) * Math.PI * 2 * (own > 0 ? 1 : 0);
        const settle = Math.sin(own * Math.PI * 5) * Math.pow(1 - own, 2) * 0.05;
        const centre = (word!.group.position.x + letter.x * word!.group.scale.x) / (width / 2);
        const reach = pointer.inside ? Math.exp(-Math.pow((pointer.x - centre) * 2.6, 2)) : 0;
        const idle = Math.sin(time.value * 0.8 + index * 0.75) * 0.075;
        letter.turn += ((pointer.inside ? (pointer.x - centre) * 0.55 * reach + view.x * 0.16 : 0) - letter.turn) * follow;
        letter.lift += (reach - letter.lift) * follow;
        letter.spin *= Math.exp(-delta * 3.2);
        letter.pivot.rotation.set(-flip + gone * (0.5 + index * 0.12), grow * (idle + letter.turn) + letter.spin + gone * (index - 2.5) * 0.35, 0);
        letter.pivot.position.y = 0.26 + letter.lift * 0.035 + wave * 0.2 + settle;
        letter.pivot.scale.set(1 / 1000, 1 / 1000, Math.max(0.01, grow) / 1000);
      });
    }
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    frameId = requestAnimationFrame(loop);
    draw(now);
  }

  layout();
  // Shaders compile in the background instead of freezing the first frame.
  await renderer.compileAsync(scene, camera);
  draw(performance.now());
  onReady();

  const resize = new ResizeObserver(() => {
    layout();
    if (!running) draw(performance.now());
  });
  resize.observe(frame);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  frame.addEventListener("click", onClick);

  return {
    setRunning(next) {
      if (next === running) return;
      running = next;
      last = 0;
      if (running) frameId = requestAnimationFrame(loop);
      else cancelAnimationFrame(frameId);
    },
    dispose() {
      cancelAnimationFrame(frameId);
      resize.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      frame.removeEventListener("click", onClick);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Sprite) {
          object.geometry.dispose();
          for (const material of [object.material].flat()) material.dispose();
        }
      });
      textures.forEach((texture) => texture.dispose());
      glow?.dispose();
      renderer.dispose();
    },
  };
}
