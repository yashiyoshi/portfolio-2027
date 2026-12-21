"use client";

import { useEffect, useRef } from "react";

const random = (from: number, to: number) => from + Math.random() * (to - from);

/** Now and then, one crosses the sky: always from somewhere else, and never two at once. */
export function ShootingStar({ isPlaying }: { isPlaying: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const star = ref.current;
    const sky = star?.parentElement;
    if (!star || !sky || !isPlaying) return;

    let timer = 0;
    const wait = (from: number, to: number) => {
      timer = window.setTimeout(shoot, random(from, to));
    };
    const shoot = () => {
      wait(6000, 14000);
      if (document.hidden) return;

      const { offsetWidth: width, offsetHeight: height } = sky;
      const goesRight = Math.random() < 0.5;
      // From the upper part of one side, gently down toward the other.
      const x = width * (goesRight ? random(0.02, 0.45) : random(0.55, 0.98));
      const y = height * random(0.02, 0.3);
      const slope = random(14, 30);
      const angle = goesRight ? slope : 180 - slope;
      const distance = Math.max(260, width * random(0.3, 0.45));
      const at = (share: number) => `translate(${x}px, ${y}px) rotate(${angle}deg) translateX(${distance * share}px)`;

      star.animate(
        [
          { transform: `${at(0)} scaleX(0.1)`, opacity: 0 },
          { transform: `${at(0.25)} scaleX(1)`, opacity: 1, offset: 0.25 },
          { transform: `${at(0.7)} scaleX(1)`, opacity: 0.9, offset: 0.7 },
          { transform: `${at(1)} scaleX(0.4)`, opacity: 0 },
        ],
        { duration: random(900, 1400), easing: "linear" },
      );
    };
    wait(4000, 8000);

    return () => {
      window.clearTimeout(timer);
      star.getAnimations().forEach((animation) => animation.cancel());
    };
  }, [isPlaying]);

  return <div ref={ref} className="shooting-star" />;
}
