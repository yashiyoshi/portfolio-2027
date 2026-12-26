"use client";

import { animate, inView } from "motion/react";
import { useEffect, useRef } from "react";
import type { getExperience } from "@/lib/content";
import { CountUp } from "./count-up";

type Numbers = Awaited<ReturnType<typeof getExperience>>[number]["numbers"];
type Visual = Numbers[number]["visual"];

/** More than this and the blocks turn into rows of small dots. */
const MAX_BLOCKS = 24;
const MAX_DOTS = 300;

/**
 * A role's headline numbers, each with a small animated picture of what it means.
 * Three across when there's room, and a compact list when there isn't.
 */
export function NumberTiles({ items }: { items: Numbers }) {
  return (
    <div className="@container mt-4">
      <ul aria-label="Key numbers" className="grid gap-2 @md:grid-cols-3 @md:gap-3">
        {items.map(({ value, label, visual }) => (
          <li
            key={`${value} ${label}`}
            className="border-line bg-panel/60 grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-4 rounded-lg border p-3 @md:flex @md:flex-col @md:items-stretch @md:gap-3"
          >
            <div className="@md:order-last">
              <CountUp
                text={value}
                className="text-highlight block font-mono text-lg leading-tight font-semibold tracking-tight whitespace-nowrap"
              />
              <span className="text-muted mt-1 block text-xs leading-snug">{label}</span>
            </div>
            <Picture value={value} visual={visual} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);

/** Where a bar starts and ends, from 0 to 1. "39% → 74%" rises, "8h → 4h" or "82%" drops. */
function barRange(value: string, visual: "rise" | "drop") {
  const [first = 0, second] = (value.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => Number(n.replaceAll(",", "")));
  const isPercent = value.includes("%");

  if (second === undefined) {
    const share = isPercent ? clamp(first / 100) : 1;
    return visual === "rise" ? { from: 0, to: share } : { from: 1, to: 1 - share };
  }
  const full = isPercent ? 100 : Math.max(first, second, 1);
  return { from: clamp(first / full), to: clamp(second / full) };
}

function Picture({ value, visual }: { value: string; visual: Visual }) {
  if (visual === "rise" || visual === "drop") return <Bar {...barRange(value, visual)} />;
  if (visual === "blocks") {
    const count = Math.round(Number(value.match(/\d[\d,]*/)?.[0].replaceAll(",", "") ?? 0));
    if (count > 0 && count <= MAX_DOTS) return <Blocks count={count} />;
  }
  return null;
}

/**
 * Plays once, the first time the element scrolls into view. The server renders the
 * finished state, and it stays that way with reduced motion turned on.
 */
function usePlayOnce(
  prepare: (element: HTMLElement) => void,
  play: (element: HTMLElement) => { stop: () => void },
  key: string,
) {
  const ref = useRef<HTMLDivElement>(null);
  const steps = useRef({ prepare, play });

  useEffect(() => {
    steps.current = { prepare, play };
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let controls: { stop: () => void } | undefined;
    steps.current.prepare(element);
    const unwatch = inView(
      element,
      () => {
        controls ??= steps.current.play(element);
      },
      { margin: "0px 0px -10% 0px" },
    );
    return () => {
      unwatch();
      controls?.stop();
    };
  }, [key]);

  return ref;
}

const ease = [0.16, 1, 0.3, 1] as const;

/** The mark shows where the number started. */
function Bar({ from, to }: { from: number; to: number }) {
  const ref = usePlayOnce(
    (track) => {
      (track.firstElementChild as HTMLElement).style.transform = `scaleX(${from})`;
    },
    (track) => animate(track.firstElementChild!, { scaleX: [from, to] }, { duration: 1.4, delay: 0.2, ease }),
    `${from} ${to}`,
  );

  return (
    <div aria-hidden="true" className="flex h-6 items-center">
      <div ref={ref} className="bg-accent/15 relative h-2.5 w-full overflow-hidden rounded-sm">
        <div className="bg-accent h-full origin-left" style={{ transform: `scaleX(${to})` }} />
        {from > 0 && from < 1 && (
          <span className="bg-highlight absolute inset-y-0 w-0.5" style={{ left: `${from * 100}%` }} />
        )}
      </div>
    </div>
  );
}

/** One block for each, filling in from the first to the last. */
function Blocks({ count }: { count: number }) {
  const isDots = count > MAX_BLOCKS;
  const ref = usePlayOnce(
    (grid) => {
      for (const block of grid.children) (block as HTMLElement).style.opacity = "0.15";
    },
    (grid) => {
      const blocks = Array.from(grid.children) as HTMLElement[];
      return animate(0, count, {
        duration: 1.4,
        delay: 0.2,
        ease: "easeOut",
        onUpdate: (filled) => {
          blocks.forEach((block, i) => {
            block.style.opacity = i < Math.round(filled) ? "1" : "0.15";
          });
        },
      });
    },
    String(count),
  );
  const columns = isDots ? 30 : count > 12 ? Math.ceil(count / 2) : count;

  return (
    <div aria-hidden="true" className="flex h-6 items-center">
      <div
        ref={ref}
        className={`grid w-full ${isDots ? "gap-px" : "gap-[3px]"}`}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={`bg-accent rounded-[1px] ${isDots ? "h-[3px]" : "h-2.5"}`} />
        ))}
      </div>
    </div>
  );
}
