import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { breathe, createResolution } from "./steady";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/*
 * A drive down Sri Lanka's south-west coast: land on the left, sea and sunset on the right, as it really is
 * when you head for Matara. Scrolling moves the car, and the evening darkens from the page's pale sky
 * at the start to the footer's night at the end. Units are metres; the road runs towards -z.
 */

export type DriveControls = { setRunning(running: boolean): void; dispose(): void };

type Options = {
  canvas: HTMLCanvasElement;
  /** The tall element whose scroll position drives the car. */
  track: HTMLElement;
  signs: string[];
  onStop(index: number): void;
  onReady(): void;
};

const LENGTH = 460;
const SIGN_AT = [0.2, 0.5, 0.8];

const raw = (hex: string) => new THREE.Color(hex).convertLinearToSRGB();
const evening = {
  top: ["#dfe5ef", "#8f86bd", "#3b3470", "#1c2145"].map(raw),
  horizon: ["#f6d3c6", "#ffab7d", "#e0685f", "#4d3566"].map(raw),
};
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
};
function blend(stops: THREE.Color[], at: number, target: THREE.Color) {
  const scaled = clamp(at) * (stops.length - 1);
  const index = Math.min(stops.length - 2, Math.floor(scaled));
  return target.lerpColors(stops[index], stops[index + 1], scaled - index);
}

/** Where the car is for a given scroll position: it slows down as it reaches each sign. */
function travel(progress: number) {
  const slow = 0.6 / (Math.PI * 2 * 3.333);
  return clamp(progress) - slow * Math.sin((clamp(progress) - 0.2) * Math.PI * 2 * 3.333) * smooth(0, 0.08, progress) * (1 - smooth(0.94, 1, progress));
}

function randomiser(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function paint(geometry: THREE.BufferGeometry, color: string) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  const value = new THREE.Color(color);
  const colors = new Float32Array(flat.attributes.position.count * 3);
  for (let i = 0; i < colors.length; i += 3) value.toArray(colors, i);
  flat.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  flat.deleteAttribute("uv");
  return flat;
}

function buildPalm() {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.2, 4, 0), new THREE.Vector3(1.5, 7.6, 0));
  const parts = [paint(new THREE.TubeGeometry(curve, 10, 0.15, 6), "#5d4a52")];
  for (let frond = 0; frond < 11; frond++) {
    const steps = 16;
    const positions: number[] = [];
    const angle = (frond / 11) * Math.PI * 2 + (frond % 2) * 0.2;
    const rise = frond % 2 ? 0.95 : 0.5;
    const spine = (t: number) => [t * 3.5, rise * Math.sin(t * 2.1) - t * t * 1.9] as const;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const [x0, y0] = spine(t0);
      const [x1, y1] = spine(t1);
      const reach = 0.12 + Math.sin(Math.PI * Math.pow(t0, 0.7)) * 0.72;
      // Two leaflets per step, hanging either side of the spine.
      for (const side of [1, -1]) {
        positions.push(x0, y0, 0, x1, y1, 0, x1 + 0.28, y1 - reach * 0.5, side * reach);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.rotateY(angle);
    geometry.translate(1.5, 7.55, 0);
    geometry.computeVertexNormals();
    parts.push(paint(geometry, frond % 3 ? "#2f6b57" : "#4a8259"));
  }
  for (const part of parts) if (!part.attributes.normal) part.computeVertexNormals();
  return mergeGeometries(parts);
}

function buildCar() {
  const car = new THREE.Group();
  const paintwork = new THREE.MeshStandardMaterial({ color: "#8e1733", roughness: 0.32, metalness: 0.25 });
  const glass = new THREE.MeshStandardMaterial({ color: "#27304f", roughness: 0.12, metalness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: "#15172a", roughness: 0.8 });
  const lamp = new THREE.MeshStandardMaterial({ color: "#c51d1d", emissive: "#ff2412", emissiveIntensity: 0.25, roughness: 0.3 });

  // Side profiles run from the back bumper (x = 0) to the front, then get stretched across the car.
  const extrude = (points: [number, number][], breadth: number, bevel: number, material: THREE.Material) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: breadth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4 });
    geometry.translate(0, 0, -(breadth - bevel * 2) / 2);
    geometry.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, material);
    car.add(mesh);
    return mesh;
  };
  extrude([[0.1, 0.34], [0.04, 0.62], [0.12, 0.9], [0.95, 0.94], [3.1, 0.9], [4.1, 0.74], [4.24, 0.56], [4.2, 0.32]], 1.7, 0.09, paintwork);
  extrude([[0.78, 0.94], [1.42, 1.3], [2.5, 1.31], [3.18, 0.92]], 1.44, 0.07, glass);
  extrude([[1.4, 1.35], [1.5, 1.39], [2.45, 1.39], [2.54, 1.35]], 1.3, 0.04, paintwork);

  const box = (size: [number, number, number], at: [number, number, number], material: THREE.Material, radius = 0.03) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 3, radius), material);
    mesh.position.set(...at);
    car.add(mesh);
    return mesh;
  };
  box([1.5, 0.045, 0.24], [0, 1.2, -0.2], paintwork, 0.02);
  for (const side of [-1, 1]) {
    box([0.06, 0.2, 0.12], [side * 0.58, 1.09, -0.2], dark);
    box([0.44, 0.2, 0.08], [side * 0.6, 0.77, 0.055], lamp, 0.035);
    box([0.17, 0.1, 0.14], [side * 0.94, 0.98, -2.75], paintwork);
    for (const z of [-0.85, -3.42]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.2, 24), dark);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side * 0.78, 0.31, z);
      car.add(wheel);
    }
  }
  box([1.72, 0.09, 0.1], [0, 0.48, 0.03], dark);
  box([0.52, 0.2, 0.03], [0, 0.72, 0.075], new THREE.MeshStandardMaterial({ color: "#f5b91c", roughness: 0.6 }), 0.012);
  box([0.36, 0.06, 0.02], [0, 0.72, 0.093], dark, 0.008);
  return { car, lamp };
}

function signTexture(text: string, family: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#1c2145";
  context.fillRect(0, 0, 1024, 384);
  context.strokeStyle = "#ffffff";
  context.lineWidth = 12;
  context.strokeRect(24, 24, 976, 336);
  context.fillStyle = "#ffffff";
  context.font = `700 250px ${family}`;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillText(text, 512, 282);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export async function createDrive({ canvas, track, signs, onStop, onReady }: Options): Promise<DriveControls> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 1400);
  const fog = new THREE.Fog("#ffffff", 40, 330);
  scene.fog = fog;

  const time = { value: 0 };
  const dusk = { value: 0 };
  const top = { value: new THREE.Color() };
  const horizon = { value: new THREE.Color() };
  const sunDirection = { value: new THREE.Vector3() };

  const route = new THREE.CatmullRomCurve3(
    [[0, 30], [0, 0], [7, -70], [-5, -150], [9, -230], [-4, -310], [6, -390], [0, -470], [0, -760]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
  );
  const samples = 420;
  const centre: THREE.Vector3[] = [];
  const across: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    centre.push(route.getPointAt(i / samples));
    const tangent = route.getTangentAt(i / samples);
    across.push(new THREE.Vector3(-tangent.z, 0, tangent.x));
  }
  const total = route.getLength();

  /** A strip that follows the road between two sideways offsets. Heights may vary along the way. */
  function ribbon(from: number, to: number, height: (i: number, edge: 0 | 1) => number, material: THREE.Material, dash?: number) {
    const positions: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= samples; i++) {
      for (const edge of [0, 1] as const) {
        const offset = edge ? to : from;
        positions.push(centre[i].x + across[i].x * offset, height(i, edge), centre[i].z + across[i].z * offset);
      }
      if (i < samples && (!dash || i % (dash * 2) < dash)) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    return mesh;
  }
  const lambert = (color: string) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
  const random = randomiser(11);
  const ridge = Array.from({ length: samples + 1 }, (_, i) => 13 + Math.sin(i * 0.09) * 5 + Math.sin(i * 0.31 + 2) * 2.4 + random() * 1.4);
  const farRidge = ridge.map((_, i) => 30 + Math.sin(i * 0.05 + 1) * 9 + Math.sin(i * 0.17) * 4);

  ribbon(-4.1, 4.1, () => 0.02, lambert("#4a4d74"));
  ribbon(-3.72, -3.6, () => 0.04, lambert("#f2f3fb"));
  ribbon(3.6, 3.72, () => 0.04, lambert("#f2f3fb"));
  ribbon(-0.08, 0.08, () => 0.04, lambert("#f2f3fb"), 2);
  ribbon(4.1, 13, (_, edge) => (edge ? -0.45 : 0), lambert("#e9bfa4"));
  ribbon(-30, -4.1, (i, edge) => (edge ? 0 : 0.8 + Math.sin(i * 0.2) * 0.4), lambert("#47785f"));
  ribbon(-74, -30, (i, edge) => (edge ? 0.8 + Math.sin(i * 0.2) * 0.4 : ridge[i]), lambert("#37654f"));
  ribbon(-210, -74, (i, edge) => (edge ? ridge[i] : farRidge[i]), lambert("#5b7288"));

  await breathe();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1200, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { time, dusk, top, horizon, sun: sunDirection },
      vertexShader: /* glsl */ `
        varying vec3 vDirection;
        void main() {
          vDirection = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 top, horizon, sun;
        uniform float time, dusk;
        varying vec3 vDirection;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
        }
        void main() {
          vec3 d = normalize(vDirection);
          float up = max(d.y, 0.0);
          vec3 c = mix(horizon, top, smoothstep(0.0, 0.42, up));
          vec2 p = d.xz / (d.y + 0.22);
          float cloud = noise(p * vec2(1.2, 3.4) + time * 0.02) * 0.6 + noise(p * vec2(3.0, 8.0) - time * 0.015) * 0.4;
          cloud = smoothstep(0.52, 0.8, cloud) * smoothstep(0.02, 0.16, up) * (1.0 - smoothstep(0.35, 0.6, up));
          c = mix(c, mix(vec3(1.0, 0.93, 0.9), horizon * 1.08, smoothstep(0.1, 0.6, dusk)), cloud * 0.55 * (1.0 - dusk * 0.6));
          float facing = max(dot(d, sun), 0.0);
          float light = 1.0 - smoothstep(0.72, 0.95, dusk);
          c += vec3(1.0, 0.55, 0.28) * (pow(facing, 10.0) * 0.24 + pow(facing, 90.0) * 0.35) * light;
          c = mix(c, vec3(1.0, 0.93, 0.74), smoothstep(0.9972, 0.9978, dot(d, sun)) * light);
          vec2 cell = floor(d.xz / (d.y + 0.35) * 120.0);
          vec2 local = fract(d.xz / (d.y + 0.35) * 120.0) - 0.5;
          float star = step(0.985, hash(cell)) * smoothstep(0.32, 0.0, length(local)) * (0.6 + 0.4 * sin(time * 1.5 + hash(cell + 3.0) * 6.28));
          c += star * smoothstep(0.6, 1.0, dusk) * smoothstep(0.05, 0.25, up);
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    }),
  );
  sky.renderOrder = -1;
  scene.add(sky);

  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1800).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: { time, dusk, top, horizon, sun: sunDirection },
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 top, horizon, sun;
        uniform float time, dusk;
        varying vec3 vWorld;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
        }
        void main() {
          vec3 view = vWorld - cameraPosition;
          float far = length(view.xz);
          float detail = 1.0 / (1.0 + far * 0.012);
          float wave = noise(vWorld.xz * vec2(0.5, 1.5) + vec2(time * 0.5, time * 0.3)) * 0.6 + noise(vWorld.xz * vec2(1.4, 3.6) - vec2(time * 0.7, 0.0)) * 0.4;
          vec3 deep = mix(vec3(0.36, 0.55, 0.66), vec3(0.13, 0.15, 0.32), smoothstep(0.1, 0.9, dusk));
          vec3 c = mix(deep, mix(horizon, top, 0.35), 0.3 + 0.55 * smoothstep(20.0, 420.0, far));
          c += (wave - 0.5) * 0.2 * detail;
          // The sun lays a broken path across the water.
          float lined = max(dot(normalize(view.xz), normalize(sun.xz)), 0.0);
          float path = pow(lined, 60.0) * 0.9 + pow(lined, 9.0) * 0.16;
          c += vec3(1.0, 0.66, 0.4) * path * smoothstep(0.36, 0.72, wave + 0.1) * (1.0 - smoothstep(0.72, 0.96, dusk));
          c = mix(c, horizon, smoothstep(240.0, 640.0, far));
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    }),
  );
  sea.position.set(705, -0.35, -300);
  scene.add(sea);

  await breathe();
  const palmMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  palmMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.time = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float time;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        float sway = pow(max(position.y, 0.0) / 7.6, 2.0);
        float seed = instanceMatrix[3][2];
        transformed.x += sin(time * 1.1 + seed) * 0.22 * sway;
        transformed.y += sin(time * 1.7 + seed + position.x * 1.6) * 0.1 * sway;`);
  };
  const palmCount = 130;
  const palms = new THREE.InstancedMesh(buildPalm(), palmMaterial, palmCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < palmCount; i++) {
    const at = Math.floor(((i + random() * 0.8) / palmCount) * samples * 0.86);
    const seaward = i % 3 === 0;
    const offset = seaward ? 6 + random() * 5 : -(6.5 + random() ** 1.6 * 34);
    dummy.position.copy(centre[at]).addScaledVector(across[at], offset);
    dummy.position.y = seaward ? -0.25 : 0.05;
    // Coastal palms lean towards the water.
    dummy.rotation.set(0, (seaward ? 0 : random() * 6.28) + (random() - 0.5) * 0.9, 0);
    dummy.scale.setScalar(0.75 + random() * 0.55);
    dummy.updateMatrix();
    palms.setMatrixAt(i, dummy.matrix);
  }
  palms.frustumCulled = false;
  scene.add(palms);

  await breathe();
  const textures: THREE.Texture[] = [];
  const family = getComputedStyle(track).fontFamily;
  const steel = lambert("#8d93b5");
  signs.forEach((text, index) => {
    // The camera trails the car, so each gantry stands a little past the stopping point.
    const at = (distanceAt(SIGN_AT[index]) + 27) / total;
    const point = route.getPointAt(at);
    const gantry = new THREE.Group();
    gantry.position.copy(point);
    gantry.lookAt(point.clone().sub(route.getTangentAt(at)));
    const texture = signTexture(text, family);
    textures.push(texture);
    const board = new THREE.Mesh(new THREE.BoxGeometry(8, 3, 0.16), [steel, steel, steel, steel, new THREE.MeshBasicMaterial({ map: texture }), steel]);
    board.position.y = 6.5;
    gantry.add(board);
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 8, 12), steel);
      post.position.set(side * 5, 4, -0.2);
      gantry.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(10, 0.18, 0.18), steel);
    beam.position.set(0, 7.7, -0.2);
    gantry.add(beam);
    scene.add(gantry);
  });

  await breathe();
  const { car, lamp } = buildCar();
  scene.add(car);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.9).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vUv; void main() { vec2 p = abs(vUv - 0.5) * 2.0; gl_FragColor = vec4(0.07, 0.07, 0.17, 0.62 * smoothstep(1.0, 0.55, p.x) * smoothstep(1.0, 0.75, p.y)); }",
  }));
  shadow.position.set(0, 0.05, -2.1);
  car.add(shadow);

  const beamLight = new THREE.SpotLight("#ffe6b8", 0, 60, 0.42, 0.7, 1.1);
  beamLight.position.set(0, 0.9, -4.2);
  beamLight.target.position.set(0, -0.2, -20);
  const rearLight = new THREE.PointLight("#ff2412", 0, 9, 1.6);
  rearLight.position.set(0, 0.7, 0.9);
  car.add(beamLight, beamLight.target, rearLight);

  const ambient = new THREE.HemisphereLight("#ffffff", "#8a7f95", 2.4);
  const sunlight = new THREE.DirectionalLight("#ffd0a3", 2.6);
  scene.add(ambient, sunlight, sunlight.target);

  function distanceAt(progress: number) {
    return 42 + travel(progress) * LENGTH;
  }

  const resolution = createResolution();
  let progress = 0;
  let stop = -1;
  let speed = 0;
  let running = false;
  let frameId = 0;
  let last = 0;
  let narrow = false;
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const side = new THREE.Vector3();

  function target() {
    const box = track.getBoundingClientRect();
    return clamp(-box.top / Math.max(1, box.height - window.innerHeight));
  }

  function draw(now: number) {
    const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (running && resolution.tick(delta)) layout();
    time.value += delta;
    const before = progress;
    progress += (target() - progress) * (1 - Math.exp(-delta * 5));
    speed += (Math.abs(progress - before) / delta - speed) * (1 - Math.exp(-delta * 6));

    const at = distanceAt(progress) / total;
    const tangent = route.getTangentAt(at);
    const ahead = route.getTangentAt(Math.min(1, at + 0.012));
    side.set(-tangent.z, 0, tangent.x);
    const turn = Math.atan2(-tangent.x, -tangent.z);
    const steer = Math.atan2(-ahead.x, -ahead.z) - turn;

    // Traffic keeps left in Sri Lanka.
    car.position.copy(route.getPointAt(at)).addScaledVector(side, -1.85);
    car.position.y = 0.02 + Math.sin(time.value * 17) * 0.006 * Math.min(1, speed * 14);
    car.rotation.set(0, turn + steer * 0.6, steer * 0.35);

    // The camera starts on the land side with the sea beyond the car, then settles in behind it.
    const swing = 1 - smooth(0, 0.15, progress);
    const orbit = Math.sin(time.value * 0.25) * 0.25;
    eye.copy(car.position).addScaledVector(tangent, -(narrow ? 9.4 : 7.4) + swing * 1.5).addScaledVector(side, 1.1 - swing * (narrow ? 2 : 3.4) + orbit);
    eye.y = 2.25 + swing * 0.9 + (narrow ? 0.7 : 0);
    look.copy(car.position).addScaledVector(tangent, 11).addScaledVector(side, narrow ? 0.9 : -2.6);
    look.y = narrow ? -1.3 : 2.1;
    camera.position.copy(eye);
    camera.lookAt(look);
    sky.position.copy(eye);

    dusk.value = progress;
    blend(evening.top, progress, top.value);
    blend(evening.horizon, progress, horizon.value);
    fog.color.setRGB(horizon.value.r, horizon.value.g, horizon.value.b, THREE.SRGBColorSpace);
    const height = 0.2 - progress * 0.24;
    sunDirection.value.set(0.42, height, -0.9).normalize();
    sunlight.position.copy(car.position).addScaledVector(sunDirection.value, 60);
    sunlight.position.y = Math.max(6, sunlight.position.y);
    sunlight.target.position.copy(car.position);
    const night = smooth(0.45, 0.95, progress);
    sunlight.intensity = 2.6 * (1 - night) + 0.12;
    sunlight.color.set(progress < 0.4 ? "#ffd9b5" : "#ff9a70");
    ambient.intensity = 2.5 - night * 1.75;
    ambient.color.set("#ffffff").lerp(new THREE.Color("#7f86d8"), night);
    lamp.emissiveIntensity = 0.25 + night * 2.6;
    rearLight.intensity = night * 7;
    beamLight.intensity = night * 130;

    const nearest = SIGN_AT.findIndex((sign, index) => progress < (index < SIGN_AT.length - 1 ? (sign + SIGN_AT[index + 1]) / 2 : Infinity));
    if (nearest !== stop) onStop((stop = nearest));
    renderer.render(scene, camera);
  }

  function layout() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(resolution.ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    narrow = camera.aspect < 1;
    camera.fov = narrow ? 58 : 46;
    camera.updateProjectionMatrix();
  }

  function loop(now: number) {
    frameId = requestAnimationFrame(loop);
    draw(now);
  }

  layout();
  progress = target();
  for (const texture of textures) renderer.initTexture(texture);
  await renderer.compileAsync(scene, camera);
  draw(performance.now());
  onReady();
  const resize = new ResizeObserver(() => {
    layout();
    if (!running) draw(performance.now());
  });
  resize.observe(canvas);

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
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          for (const material of [object.material].flat()) material.dispose();
        }
      });
      palms.dispose();
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    },
  };
}
