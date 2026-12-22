"use client";

import type { Body, Constraint } from "matter-js";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMotion } from "./scene/motion";

type Group = { name: string; skills: string[] };
type Yard = { toss(group: number): void; run(on: boolean): void; stop(): void };

/**
 * Skills as number plates that drop into a pile. They can be thrown with a mouse or tapped on a phone.
 * Without motion they stay in tidy rows under their group names.
 */
export default function Plates({ groups }: { groups: Group[] }) {
  const yard = useRef<HTMLDivElement>(null);
  const world = useRef<Yard | null>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loose, setLoose] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const playing = useMotion();

  useEffect(() => {
    const element = yard.current!;
    const approach = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "0px 0px -35% 0px" });
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    const size = new ResizeObserver(() => setWidth(element.clientWidth));
    approach.observe(element);
    watch.observe(element);
    size.observe(element);
    return () => {
      approach.disconnect();
      watch.disconnect();
      size.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!near || !playing || !width) return;
    const element = yard.current!;
    const plates = [...element.querySelectorAll<HTMLElement>(".plate")];
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    import("matter-js").then(({ default: Matter }) => {
      if (cancelled) return;
      const { Bodies, Body, Composite, Constraint, Engine } = Matter;
      const sizes = plates.map((plate) => [plate.offsetWidth, plate.offsetHeight]);
      element.dataset.loose = "";
      setLoose(true);
      const height = element.clientHeight;
      const engine = Engine.create({ enableSleeping: true, positionIterations: 7 });
      const wall = { isStatic: true, friction: 0.6 };
      Composite.add(engine.world, [
        Bodies.rectangle(width / 2, height + 100, width * 3, 200, wall),
        Bodies.rectangle(-100, height / 2 - 1500, 200, height + 5000, wall),
        Bodies.rectangle(width + 100, height / 2 - 1500, 200, height + 5000, wall),
      ]);
      const bodies = plates.map((plate, index) => {
        const [w, h] = sizes[index];
        const spread = ((index * 0.618) % 1) * (width - w) + w / 2;
        return Bodies.rectangle(spread, -100 - index * 62, w, h, { angle: ((index % 5) - 2) * 0.22, friction: 0.5, restitution: 0.28, density: 0.002, chamfer: { radius: 5 }, slop: 0.02 });
      });
      Composite.add(engine.world, bodies);

      // Phones take one larger step per frame.
      const step = window.matchMedia("(pointer: coarse)").matches ? 16.667 : 8.333;
      const most = Math.round(33.4 / step);
      let frame = 0;
      let last = 0;
      let held: Constraint | null = null;
      function tick(now: number) {
        frame = requestAnimationFrame(tick);
        // Fixed steps keep the pile stable whatever the screen's refresh rate.
        const steps = Math.min(most, Math.floor((now - last + 0.5) / step));
        if (steps < 1) return;
        last = steps === most ? now : last + steps * step;
        for (let count = 0; count < steps; count++) Engine.update(engine, step);
        bodies.forEach((body, index) => {
          if (body.isSleeping && plates[index].style.transform) return;
          const [w, h] = sizes[index];
          plates[index].style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
        });
      }
      const wake = () => bodies.forEach((body) => Matter.Sleeping.set(body, false));
      const hop = (body: Body, power: number) => {
        Matter.Sleeping.set(body, false);
        Body.setVelocity(body, { x: (Math.random() - 0.5) * 9, y: -power });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.22);
      };

      const place = (event: PointerEvent) => {
        const box = element.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
      };
      function down(event: PointerEvent) {
        const index = plates.indexOf((event.target as HTMLElement).closest<HTMLElement>(".plate")!);
        if (index < 0) return;
        if (event.pointerType !== "mouse") return hop(bodies[index], 13);
        event.preventDefault();
        wake();
        const at = place(event);
        const body = bodies[index];
        held = Constraint.create({ pointA: at, bodyB: body, pointB: { x: at.x - body.position.x, y: at.y - body.position.y }, length: 0.01, stiffness: 0.12, damping: 0.1 });
        Composite.add(engine.world, held);
        element.dataset.held = "";
      }
      function move(event: PointerEvent) {
        if (!held) return;
        const at = place(event);
        held.pointA = { x: Math.min(width - 10, Math.max(10, at.x)), y: Math.min(height - 10, at.y) };
      }
      function up() {
        if (held) Composite.remove(engine.world, held);
        held = null;
        delete element.dataset.held;
      }
      element.addEventListener("pointerdown", down);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);

      const controls: Yard = {
        toss: (group) => {
          wake();
          bodies.forEach((body, index) => Number(plates[index].dataset.group) === group && hop(body, 15 + Math.random() * 5));
        },
        run: (on) => {
          cancelAnimationFrame(frame);
          last = performance.now();
          if (on) frame = requestAnimationFrame(tick);
        },
        stop: () => cancelAnimationFrame(frame),
      };
      world.current = controls;
      controls.run(true);
      cleanups.push(() => {
        controls.stop();
        element.removeEventListener("pointerdown", down);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        Engine.clear(engine);
      });
    }).catch(() => undefined);

    return () => {
      cancelled = true;
      cleanups.forEach((clean) => clean());
      world.current = null;
      delete element.dataset.loose;
      delete element.dataset.held;
      plates.forEach((plate) => (plate.style.transform = ""));
      setLoose(false);
    };
  }, [near, playing, width]);

  useEffect(() => world.current?.run(visible), [visible, loose]);

  function pick(index: number) {
    const next = picked === index ? null : index;
    setPicked(next);
    if (next !== null) world.current?.toss(next);
  }

  return (
    <>
      {loose && (
        <div className="plate-picks" role="group" aria-label="Highlight a kind of skill">
          {groups.map((group, index) => (
            <button key={group.name} type="button" aria-pressed={picked === index} onClick={() => pick(index)}>{group.name}</button>
          ))}
        </div>
      )}
      <div ref={yard} className="yard">
        {groups.map((group, index) => (
          <div key={group.name} className="plate-group">
            <h3>{group.name}</h3>
            <ul>
              {group.skills.map((skill) => (
                <li key={skill} data-group={index} className={`plate ${index % 2 ? "plate-front" : ""} ${picked !== null && picked !== index ? "is-dim" : ""}`} style={{ "--length": skill.length } as CSSProperties}>{skill}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
