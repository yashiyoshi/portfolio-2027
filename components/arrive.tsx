"use client";

import { useEffect, useRef } from "react";

/**
 * Holds back the entrance animations inside it (.enter, .word and .name) until it
 * scrolls into view. Only the script does this, so without JavaScript nothing is
 * hidden, and a page opened further down skips the wait.
 */
export function Arrive({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          delete element.dataset.waiting;
          observer.disconnect();
        } else {
          element.dataset.waiting = "";
        }
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.waiting;
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
