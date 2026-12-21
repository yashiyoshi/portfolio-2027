"use client";

import { useEffect, useState } from "react";

export type NavSection = { id: string; label: string };

export function SectionNav({ sections }: { sections: NavSection[] }) {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    let frame = 0;

    // The active section is the last one above a line a third of the way down the
    // screen. The line sinks to the bottom as the page ends, so short final
    // sections still get their turn on tall screens.
    const update = () => {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? window.scrollY / distance : 0;
      const line = window.innerHeight * Math.max(0.33, progress);
      const passed = sections.filter(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top <= line;
      });
      setActiveId((passed.at(-1) ?? sections[0])?.id);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <nav aria-label="Sections" className="short:mt-5 mt-12 hidden md:block">
      <ul>
        {sections.map(({ id, label }) => {
          const isActive = id === activeId;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={isActive ? "location" : undefined}
                className={`group short:py-1 inline-flex items-center gap-4 py-2 text-sm font-medium transition-colors duration-300 ${
                  isActive ? "text-heading" : "text-muted hover:text-highlight"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-px transition-all duration-300 ${
                    isActive ? "bg-accent w-14" : "bg-muted/60 w-7 group-hover:bg-highlight group-hover:w-14"
                  }`}
                />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
