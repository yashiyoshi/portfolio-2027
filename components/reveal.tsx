"use client";

import { useEffect, useRef } from "react";

/**
 * Fades its content up as it enters from the bottom of the screen, and back out
 * if it leaves the same way, so it plays again on the next pass. Content is only
 * ever hidden by this script, so it stays readable if JavaScript fails.
 * (Fading out through the top is .fade-exit in globals.css.)
 */
export function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isBelow = !entry.isIntersecting && entry.boundingClientRect.top > 0;
        element.dataset.reveal = isBelow ? "hidden" : "shown";
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
