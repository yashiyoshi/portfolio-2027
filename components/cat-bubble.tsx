"use client";

import { useEffect, useRef } from "react";

/**
 * A cat's speech bubble that only shows while the middle of the screen is inside
 * the bubble's section, so only one cat talks at a time. If JavaScript fails, the
 * bubble just stays up.
 */
export function CatBubble({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bubble = ref.current;
    const section = bubble?.closest("section");
    if (!bubble || !section) return;

    bubble.dataset.talk = "quiet";
    // A one-pixel line across the middle of the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        bubble.dataset.talk = entry.isIntersecting ? "talking" : "quiet";
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      delete bubble.dataset.talk;
    };
  }, []);

  return (
    <div ref={ref} className="cat-bubble">
      {children}
    </div>
  );
}
