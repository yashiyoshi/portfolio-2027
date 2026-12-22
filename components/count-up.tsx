"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

const numbers = /\d[\d,]*(?:\.\d+)?/g;

/** The text with every number scaled by progress (0 to 1), keeping decimals and thousands commas. */
function scaled(text: string, progress: number) {
  return text.replace(numbers, (match) => {
    const decimals = match.split(".")[1]?.length ?? 0;
    const value = Number(match.replaceAll(",", "")) * progress;
    return match.includes(",")
      ? value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : value.toFixed(decimals);
  });
}

/**
 * Counts every number in the text up from zero the first time it scrolls into view,
 * so "8h → 4h" or "82%" both work. The server renders the final text, screen readers
 * only ever get the final text, and nothing moves with reduced motion turned on.
 */
export function CountUp({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let stop: (() => void) | undefined;
    element.textContent = scaled(text, 0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const controls = animate(0, 1, {
          duration: 1.4,
          ease: [0.16, 1, 0.3, 1],
          onUpdate: (progress) => {
            element.textContent = scaled(text, progress);
          },
        });
        stop = () => controls.stop();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      stop?.();
      element.textContent = text;
    };
  }, [text]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {text}
      </span>
    </span>
  );
}
