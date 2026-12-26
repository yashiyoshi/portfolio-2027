"use client";

import { scroll } from "motion/react";
import { useEffect, useRef } from "react";
import type { getProcess } from "@/lib/content";
import { serviceIcons } from "@/lib/icons";
import { Icon } from "./icon";

type Process = Awaited<ReturnType<typeof getProcess>>;

/**
 * Outlined keys joined by a line that draws as the page scrolls. Each key gets pressed
 * and lights up when the line reaches it. The server renders the finished state, which
 * is also what shows without JavaScript or with reduced motion turned on.
 */
export function ProcessStrip({ heading, steps }: Process) {
  const stripRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const line = lineRef.current;
    if (!strip || !line) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const keys = Array.from(strip.querySelectorAll("li"));
    const last = Math.max(keys.length - 1, 1);
    strip.dataset.live = "";

    const stop = scroll(
      (progress: number) => {
        line.style.transform = `scaleX(${progress})`;
        keys.forEach((key, i) => {
          // Just above zero, so the first key waits for the line to start.
          key.toggleAttribute("data-on", progress >= Math.max(i / last - 0.01, 0.02));
        });
      },
      // Starts near the bottom of the screen and is done a little above the middle.
      { target: strip, offset: ["start 85%", "start 40%"] },
    );

    return () => {
      stop();
      delete strip.dataset.live;
      line.style.transform = "";
      keys.forEach((key) => key.removeAttribute("data-on"));
    };
  }, [steps]);

  return (
    <>
      <h2 id="process-heading" className="text-muted mb-6 text-center text-sm font-medium">
        {heading}
      </h2>
      <div ref={stripRef} className="process" style={{ "--steps": steps.length } as React.CSSProperties}>
        <div aria-hidden="true" className="process-line">
          <span ref={lineRef} />
        </div>
        <ol className="contents">
          {steps.map(({ title, text, icon }) => (
            <li key={title}>
              <span aria-hidden="true" className="icon-key">
                <span>
                  <Icon path={serviceIcons[icon].path} className="size-1/2" />
                </span>
              </span>
              <span className="text-heading mt-3 font-medium">{title}</span>
              {text && <span className="text-muted mt-0.5 text-xs leading-snug text-balance">{text}</span>}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
