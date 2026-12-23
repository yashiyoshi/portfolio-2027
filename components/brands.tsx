"use client";

import { useEffect, useRef, useState } from "react";
import { type SittingCat, WithCats } from "./section-cat";

type Brand = { name: string; logo: string; about: string; role: string };

/** The logo being shown, which copy of the row it's in, and the middle of it measured from the left of the strip. */
type Tip = { index: number; isCopy: boolean; x: number };

type RowProps = {
  items: readonly Brand[];
  isCopy?: boolean;
  /** The hovered logo in this row, if any. */
  active: number | null;
  onShow: (index: number, isCopy: boolean, logo: HTMLElement) => void;
  onHide: () => void;
};

function Row({ items, isCopy = false, active, onShow, onHide }: RowProps) {
  return (
    <ul
      aria-hidden={isCopy || undefined}
      className={`motion-safe:animate-marquee flex items-center group-hover:[animation-play-state:paused] group-data-paused:[animation-play-state:paused] motion-safe:min-w-full motion-safe:shrink-0 motion-safe:will-change-transform motion-safe:justify-around motion-reduce:flex-wrap motion-reduce:gap-y-4 ${
        isCopy ? "motion-reduce:hidden" : ""
      }`}
    >
      {items.map(({ name, logo }, i) => (
        <li
          key={name}
          className="brand shrink-0 motion-safe:mx-6 motion-reduce:mr-10"
          data-active={active === i || undefined}
        >
          <button
            type="button"
            tabIndex={isCopy ? -1 : undefined}
            aria-describedby={!isCopy && active === i ? "brand-tip" : undefined}
            className="relative block cursor-default"
            // Only a mouse hovers. A finger that lands on a logo while scrolling the
            // page isn't a tap, so it mustn't stop the row; a real tap is handled by onClick.
            onPointerEnter={(event) =>
              event.pointerType === "mouse" &&
              onShow(i, isCopy, event.currentTarget)
            }
            // A tap leaves the bubble up until the next tap elsewhere.
            onPointerLeave={(event) =>
              event.pointerType === "mouse" && onHide()
            }
            onFocus={(event) => onShow(i, isCopy, event.currentTarget)}
            onBlur={onHide}
            onClick={(event) => onShow(i, isCopy, event.currentTarget)}
          >
            {/* The real logo sets the size and fades in on hover; until then a one-color copy shows. */}
            {/* Wide wordmarks and square marks fit the same box, so they look about the same size. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo}
              alt={name}
              className="brand-color block max-h-10 max-w-34"
            />
            <span
              aria-hidden="true"
              className="brand-mono bg-muted absolute inset-0"
              style={{
                maskImage: `url("${logo}")`,
                maskSize: "contain",
                maskRepeat: "no-repeat",
                maskPosition: "center",
              }}
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * The scrolling "Worked with" logos, with the About cat across from the heading.
 * Hovering, tapping or tabbing to a logo stops the row and says what the brand is.
 */
export function Brands({
  items,
  cats,
}: {
  items: readonly Brand[];
  cats: readonly SittingCat[];
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  const show = (index: number, isCopy: boolean, logo: HTMLElement) => {
    const strip = stripRef.current;
    if (!strip) return;
    const stripRect = strip.getBoundingClientRect();
    const logoRect = logo.getBoundingClientRect();
    setTip({
      index,
      isCopy,
      x: logoRect.left + logoRect.width / 2 - stripRect.left,
    });
  };
  const hide = () => setTip(null);
  const shown = tip && items[tip.index];

  // Phones don't always move focus on a tap, so a tap anywhere else closes the bubble.
  useEffect(() => {
    if (!tip) return;
    const close = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(".brand"))
        setTip(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [tip]);

  if (items.length === 0) return null;

  return (
    <div className="mt-10">
      <WithCats cats={cats}>
        <h3 className="text-muted text-sm">Worked with</h3>
      </WithCats>
      <div ref={stripRef} className="relative mt-4">
        {shown && (
          <div
            id="brand-tip"
            role="tooltip"
            className="brand-tip"
            style={{ "--x": `${tip.x}px` } as React.CSSProperties}
          >
            <p className="text-highlight font-mono font-semibold">
              {shown.name}
            </p>
            {shown.about && <p className="mt-0.5">{shown.about}</p>}
            {shown.role && <p className="text-muted mt-0.5">{shown.role}</p>}
          </div>
        )}
        <div
          data-paused={tip ? "" : undefined}
          className="group motion-safe:fade-edges flex overflow-hidden py-1"
          style={
            {
              "--marquee-duration": `${items.length * 8}s`,
            } as React.CSSProperties
          }
        >
          {/* The second copy follows the first, so the loop has no gap. */}
          <Row
            items={items}
            active={tip && !tip.isCopy ? tip.index : null}
            onShow={show}
            onHide={hide}
          />
          <Row
            items={items}
            isCopy
            active={tip?.isCopy ? tip.index : null}
            onShow={show}
            onHide={hide}
          />
        </div>
      </div>
    </div>
  );
}
