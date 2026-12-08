"use client";

import { useEffect, useRef, useState } from "react";
import { Orange } from "@phosphor-icons/react";

type Body = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  angularVelocity: number;
};

const MAX_TOMATOES = 48;
const MAX_SPEED = 860;
const ELASTICITY = 0.66;
const WALL_FRICTION = 0.9;
const AIR_FRICTION = 0.992;
const GRAVITY_STRENGTH = 620;
const SENSOR_DEAD_ZONE = 0.055;
const SHAKE_THRESHOLD = 4.8;
const SHAKE_COOLDOWN_MS = 180;
const ENABLE_EVENT = "tomato-physics:enable";

export function enableTomatoMotionSensors() {
  window.dispatchEvent(new Event(ENABLE_EVENT));
}

type TomatoPhysicsProps = {
  count: number;
  color?: string;
  accent?: string;
  speedScale?: number;
  sizeScale?: number;
  maxTomatoes?: number;
  emptyLabel?: string;
};

export function TomatoPhysics({
  count,
  color = "#ef4444",
  accent = "#f97316",
  speedScale = 1,
  sizeScale = 1,
  maxTomatoes = MAX_TOMATOES,
  emptyLabel,
}: TomatoPhysicsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const elementRefs = useRef(new Map<number, HTMLDivElement>());
  const bodiesRef = useRef<Body[]>([]);
  const targetGravityRef = useRef({ x: 0, y: GRAVITY_STRENGTH * 0.34 });
  const gravityRef = useRef({ x: 0, y: GRAVITY_STRENGTH * 0.34 });
  const sensorActiveRef = useRef(false);
  const lastShakeRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const nextIdRef = useRef(1);
  const [ids, setIds] = useState<number[]>([]);
  const visibleCount = Math.min(maxTomatoes, Math.max(0, count));

  useEffect(() => {
    setIds((current) => {
      if (current.length === visibleCount) return current;
      if (current.length > visibleCount) {
        const next = current.slice(0, visibleCount);
        const keep = new Set(next);
        bodiesRef.current = bodiesRef.current.filter((body) => keep.has(body.id));
        return next;
      }
      const additions = Array.from({ length: visibleCount - current.length }, () => nextIdRef.current++);
      return [...current, ...additions];
    });
  }, [visibleCount]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const radius = Math.max(15, Math.min(28, rect.width / 28)) * sizeScale;
    for (const id of ids) {
      if (bodiesRef.current.some((body) => body.id === id)) continue;
      bodiesRef.current.push({
        id,
        x: radius + Math.random() * Math.max(1, rect.width - radius * 2),
        y: radius + Math.random() * Math.max(1, Math.min(90, rect.height * 0.2)),
        vx: (Math.random() - 0.5) * 90 * speedScale,
        vy: Math.random() * 45 * speedScale,
        radius,
        rotation: Math.random() * 360,
        angularVelocity: (Math.random() - 0.5) * 80,
      });
    }
  }, [ids, sizeScale, speedScale]);

  useEffect(() => {
    let permissionGranted = false;

    const requestPermission = async () => {
      const motion = DeviceMotionEvent as typeof DeviceMotionEvent & { requestPermission?: () => Promise<"granted" | "denied"> };
      const orientation = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };
      try {
        const motionResult = motion.requestPermission ? await motion.requestPermission() : "granted";
        const orientationResult = orientation.requestPermission ? await orientation.requestPermission() : "granted";
        permissionGranted = motionResult === "granted" && orientationResult === "granted";
      } catch {
        permissionGranted = false;
      }
    };

    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta == null || event.gamma == null) return;
      if (!permissionGranted && "requestPermission" in DeviceOrientationEvent) return;
      sensorActiveRef.current = true;
      const beta = Math.max(-75, Math.min(75, event.beta)) * Math.PI / 180;
      const gamma = Math.max(-75, Math.min(75, event.gamma)) * Math.PI / 180;
      const rotated = rotateForScreen(Math.sin(gamma), Math.sin(beta));
      const magnitude = Math.hypot(rotated.x, rotated.y);
      const scale = magnitude < SENSOR_DEAD_ZONE ? 0 : Math.min(1, magnitude);
      targetGravityRef.current = {
        x: magnitude ? rotated.x / magnitude * GRAVITY_STRENGTH * scale : 0,
        y: magnitude ? rotated.y / magnitude * GRAVITY_STRENGTH * scale : 0,
      };
    };

    const onMotion = (event: DeviceMotionEvent) => {
      const acceleration = event.acceleration;
      if (!acceleration || acceleration.x == null || acceleration.y == null) return;
      const magnitude = Math.hypot(acceleration.x, acceleration.y, acceleration.z ?? 0);
      const now = performance.now();
      if (magnitude < SHAKE_THRESHOLD || now - lastShakeRef.current < SHAKE_COOLDOWN_MS) return;
      lastShakeRef.current = now;
      const vector = rotateForScreen(acceleration.x, -acceleration.y);
      applyImpulse(bodiesRef.current, vector.x * 23 * speedScale, vector.y * 23 * speedScale, magnitude * 4 * speedScale);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (sensorActiveRef.current) return;
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width) * 2 - 1;
      const y = (event.clientY - rect.top) / Math.max(1, rect.height) * 2 - 1;
      const magnitude = Math.hypot(x, y);
      const activeMagnitude = magnitude < 0.12 ? 0 : Math.min(1, magnitude);
      targetGravityRef.current = {
        x: magnitude ? x / magnitude * GRAVITY_STRENGTH * 0.72 * activeMagnitude : 0,
        y: magnitude ? y / magnitude * GRAVITY_STRENGTH * 0.72 * activeMagnitude : GRAVITY_STRENGTH * 0.2,
      };

      const now = performance.now();
      const previous = lastPointerRef.current;
      if (previous) {
        const elapsed = Math.max(8, now - previous.time);
        const vx = (event.clientX - previous.x) / elapsed * 1000;
        const vy = (event.clientY - previous.y) / elapsed * 1000;
        const speed = Math.hypot(vx, vy);
        if (speed > 1150 && now - lastShakeRef.current > SHAKE_COOLDOWN_MS) {
          lastShakeRef.current = now;
          applyImpulse(bodiesRef.current, vx * 0.11 * speedScale, vy * 0.11 * speedScale, Math.min(180, speed * 0.035) * speedScale);
        }
      }
      lastPointerRef.current = { x: event.clientX, y: event.clientY, time: now };
    };

    window.addEventListener(ENABLE_EVENT, requestPermission);
    window.addEventListener("deviceorientation", onOrientation);
    window.addEventListener("devicemotion", onMotion);
    window.addEventListener("pointermove", onPointerMove);
    return () => {
      window.removeEventListener(ENABLE_EVENT, requestPermission);
      window.removeEventListener("deviceorientation", onOrientation);
      window.removeEventListener("devicemotion", onMotion);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [speedScale]);

  useEffect(() => {
    let animationFrame = 0;
    let previousTime = performance.now();

    const frame = (now: number) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const dt = Math.min(0.032, Math.max(0.001, (now - previousTime) / 1000));
      previousTime = now;

      const interpolation = 1 - Math.exp(-8 * dt);
      gravityRef.current.x += (targetGravityRef.current.x - gravityRef.current.x) * interpolation;
      gravityRef.current.y += (targetGravityRef.current.y - gravityRef.current.y) * interpolation;
      const bodies = bodiesRef.current;

      for (const body of bodies) {
        body.vx += gravityRef.current.x * speedScale * dt;
        body.vy += gravityRef.current.y * speedScale * dt;
        const friction = Math.pow(AIR_FRICTION, dt * 60);
        body.vx *= friction;
        body.vy *= friction;
        const speed = Math.hypot(body.vx, body.vy);
        const scaledMaxSpeed = MAX_SPEED * speedScale;
        if (speed > scaledMaxSpeed) {
          body.vx = body.vx / speed * scaledMaxSpeed;
          body.vy = body.vy / speed * scaledMaxSpeed;
        }
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        body.rotation += body.angularVelocity * dt;
        collideWithWalls(body, rect.width, rect.height);
      }

      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) resolveBodyCollision(bodies[i], bodies[j]);
      }

      for (const body of bodies) {
        const element = elementRefs.current.get(body.id);
        if (element) element.style.transform = `translate3d(${body.x - body.radius}px, ${body.y - body.radius}px, 0) rotate(${body.rotation}deg)`;
      }
      animationFrame = requestAnimationFrame(frame);
    };
    animationFrame = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animationFrame);
  }, [speedScale]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {ids.map((id) => (
        <div key={id} ref={(element) => { if (element) elementRefs.current.set(id, element); else elementRefs.current.delete(id); }} className="absolute left-0 top-0 will-change-transform">
          <Orange
            weight="fill"
            style={{
              color,
              width: `clamp(${30 * sizeScale}px, ${4 * sizeScale}vw, ${56 * sizeScale}px)`,
              height: `clamp(${30 * sizeScale}px, ${4 * sizeScale}vw, ${56 * sizeScale}px)`,
              filter: `drop-shadow(0 7px 7px color-mix(in srgb, ${accent} 28%, rgba(0,0,0,.48)))`,
            }}
          />
        </div>
      ))}
      {count === 0 && emptyLabel && <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs text-white/35">{emptyLabel}</p>}
      {count > maxTomatoes && <span className="absolute bottom-3 right-4 text-xs text-white/50">+{count - maxTomatoes}</span>}
    </div>
  );
}

function applyImpulse(bodies: Body[], x: number, y: number, randomStrength: number) {
  for (const body of bodies) {
    body.vx += x + (Math.random() - 0.5) * randomStrength;
    body.vy += y + (Math.random() - 0.5) * randomStrength;
    body.angularVelocity += (Math.random() - 0.5) * randomStrength * 1.8;
  }
}

function rotateForScreen(x: number, y: number) {
  const legacyWindow = window as Window & { orientation?: number };
  const angle = screen.orientation?.angle ?? legacyWindow.orientation ?? 0;
  const radians = -angle * Math.PI / 180;
  return { x: x * Math.cos(radians) - y * Math.sin(radians), y: x * Math.sin(radians) + y * Math.cos(radians) };
}

function collideWithWalls(body: Body, width: number, height: number) {
  if (body.x < body.radius) { body.x = body.radius; body.vx = Math.abs(body.vx) * ELASTICITY; body.vy *= WALL_FRICTION; }
  if (body.x > width - body.radius) { body.x = width - body.radius; body.vx = -Math.abs(body.vx) * ELASTICITY; body.vy *= WALL_FRICTION; }
  if (body.y < body.radius) { body.y = body.radius; body.vy = Math.abs(body.vy) * ELASTICITY; body.vx *= WALL_FRICTION; }
  if (body.y > height - body.radius) { body.y = height - body.radius; body.vy = -Math.abs(body.vy) * ELASTICITY; body.vx *= WALL_FRICTION; body.angularVelocity *= 0.88; }
}

function resolveBodyCollision(a: Body, b: Body) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || 0.001;
  const minimum = a.radius + b.radius;
  if (distance >= minimum) return;
  const nx = dx / distance;
  const ny = dy / distance;
  const overlap = minimum - distance;
  a.x -= nx * overlap * 0.5;
  a.y -= ny * overlap * 0.5;
  b.x += nx * overlap * 0.5;
  b.y += ny * overlap * 0.5;
  const relativeVelocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (relativeVelocity >= 0) return;
  const impulse = -(1 + ELASTICITY) * relativeVelocity * 0.5;
  a.vx -= impulse * nx;
  a.vy -= impulse * ny;
  b.vx += impulse * nx;
  b.vy += impulse * ny;
  const tangentX = -ny;
  const tangentY = nx;
  const tangentVelocity = (b.vx - a.vx) * tangentX + (b.vy - a.vy) * tangentY;
  const frictionImpulse = tangentVelocity * 0.045;
  a.vx += frictionImpulse * tangentX;
  a.vy += frictionImpulse * tangentY;
  b.vx -= frictionImpulse * tangentX;
  b.vy -= frictionImpulse * tangentY;
}
