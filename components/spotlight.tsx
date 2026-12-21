"use client";

import { useEffect, useRef } from "react";

const SIZE = 640;
const CELL = 40;

const mod = (value: number) => ((value % CELL) + CELL) % CELL;

/**
 * A soft glow that follows the mouse and lights up the grid lines around it.
 * It trails slightly behind, unless reduced motion is on. Only transforms change
 * as it moves, and never through React state.
 */
export function Spotlight() {
  const glowRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = glowRef.current;
    const grid = gridRef.current;
    if (!glow || !grid) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = { x: 0, y: 0 };
    let current = target;

    const draw = () => {
      const distance = Math.hypot(target.x - current.x, target.y - current.y);
      // Jump on the first move, when it is hidden, and when motion is reduced.
      const jump = reducedMotion.matches || distance < 1 || !("on" in glow.dataset);
      current = jump
        ? target
        : {
            x: current.x + (target.x - current.x) * 0.14,
            y: current.y + (target.y - current.y) * 0.14,
          };
      const x = Math.round(current.x);
      const y = Math.round(current.y);
      frame = jump ? 0 : requestAnimationFrame(draw);
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      // Shift the bright grid back so its lines stay on top of the page's grid.
      grid.style.transform = `translate3d(${-mod(x)}px, ${-mod(y)}px, 0)`;
      glow.dataset.on = "";
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target = { x: event.clientX - SIZE / 2, y: event.clientY - SIZE / 2 };
      frame ||= requestAnimationFrame(draw);
    };
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      delete glow.dataset.on;
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);

  return (
    <div ref={glowRef} className="spotlight">
      <div ref={gridRef} className="backdrop-grid" />
    </div>
  );
}
