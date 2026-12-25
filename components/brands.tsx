"use client";

import { useEffect, useRef, useState } from "react";
import { type SittingCat, WithCats } from "./section-cat";

type Brand = { name: string; logo: string; about: string; role: string };

/** How long one logo takes to go by, so a longer row doesn't scroll faster. */
const SECONDS_PER_LOGO = 3;
/** How fast the row drifts under the mouse, as a share of its normal speed. */
const HOVER_SPEED = 0.12;
/** Roughly how long the row takes to slow down or pick up again, in seconds. */
const EASE_SECONDS = 0.3;

/** The logo being shown, which copy of the row it's in, and the middle of it measured from the left of the strip. */
type Tip = { index: number; isCopy: boolean; x: number };

type RowProps = {
  items: readonly Brand[];
  isCopy?: boolean;
  listRef: (element: HTMLUListElement | null) => void;
  /** The hovered logo in this row, if any. */
  active: number | null;
  onShow: (index: number, isCopy: boolean, logo: HTMLElement) => void;
  onHide: () => void;
};

function Row({ items, isCopy = false, listRef, active, onShow, onHide }: RowProps) {
  return (
    <ul
      ref={listRef}
      aria-hidden={isCopy || undefined}
      className={`flex items-center motion-safe:min-w-full motion-safe:shrink-0 motion-safe:will-change-transform motion-safe:justify-around motion-reduce:flex-wrap motion-reduce:gap-y-4 ${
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
 * Hovering slows the row to a drift; tapping or tabbing to a logo stops it, so the
 * logo can't wander off. Each of them says what the brand is.
 *
 * The script moves the row, not a CSS animation. iPhones run a CSS animation on
 * two clocks that drift apart, and the row jumped between the two while the page
 * scrolled. Like the cats, it's written straight to the page, never through React state.
 */
export function Brands({
  items,
  cats,
}: {
  items: readonly Brand[];
  cats: readonly SittingCat[];
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<(HTMLUListElement | null)[]>([]);
  const [tip, setTip] = useState<Tip | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  /** The same as `tip`, for the script that moves the row. */
  const tipRef = useRef<Tip | null>(null);
  const isMouseOver = useRef(false);
  useEffect(() => {
    tipRef.current = tip;
  }, [tip]);

  useEffect(() => {
    const strip = stripRef.current;
    const rows = rowsRef.current;
    if (!strip || !rows[0]) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = rows[0].offsetWidth;
    const resize = new ResizeObserver(() => {
      width = rows[0]?.offsetWidth ?? 0;
    });
    resize.observe(rows[0]);

    /** How far the row has gone, from 0 to the width of one copy. */
    let offset = 0;
    /** The current speed, as a share of the normal one. */
    let speed = 1;
    let before = 0;
    let frame = 0;
    const place = (x: number) => {
      // On whole device pixels, so the logos don't shimmer. Not when slowed down:
      // there, moving a whole pixel at a time shows as ticking.
      const pixels =
        speed > 0.9 ? Math.round(x * devicePixelRatio) / devicePixelRatio : x;
      for (const row of rows) if (row) row.style.transform = x ? `translate3d(${-pixels}px, 0, 0)` : "";
    };
    /** Keeps the name bubble over its logo while the row moves. */
    const followLogo = () => {
      const shownTip = tipRef.current;
      const logo =
        shownTip &&
        rows[shownTip.isCopy ? 1 : 0]?.children[shownTip.index]?.firstElementChild;
      if (!logo || !bubbleRef.current) return;
      const rect = logo.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - strip.getBoundingClientRect().left;
      bubbleRef.current.style.setProperty("--x", `${x}px`);
    };
    const tick = (now: number) => {
      const seconds = before ? Math.min(0.05, (now - before) / 1000) : 0;
      before = now;
      const target = isMouseOver.current ? HOVER_SPEED : tipRef.current ? 0 : 1;
      speed += (target - speed) * (1 - Math.exp(-seconds / EASE_SECONDS));
      if (Math.abs(target - speed) < 0.002) speed = target;
      if (width > 0 && speed > 0) {
        offset += (seconds * speed * width) / (items.length * SECONDS_PER_LOGO);
        if (offset >= width) {
          offset %= width;
          // The first copy has just taken the second one's place, so the bubble moves to it.
          if (tipRef.current?.isCopy) {
            tipRef.current = { ...tipRef.current, isCopy: false };
            setTip(tipRef.current);
          }
        }
        place(offset);
        followLogo();
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame || reducedMotion.matches) return;
      before = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Only while it's on screen.
    const view = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    view.observe(strip);
    // With reduced motion the logos sit still, wrapped onto more lines.
    const onMotionChange = () => {
      if (!reducedMotion.matches) return start();
      stop();
      offset = 0;
      place(0);
    };
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      resize.disconnect();
      view.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, [items.length]);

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
            ref={bubbleRef}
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
          className="motion-safe:fade-edges flex overflow-hidden py-1"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") isMouseOver.current = true;
          }}
          onPointerLeave={() => {
            isMouseOver.current = false;
          }}
        >
          {/* The second copy follows the first, so the loop has no gap. */}
          <Row
            items={items}
            listRef={(element) => {
              rowsRef.current[0] = element;
            }}
            active={tip && !tip.isCopy ? tip.index : null}
            onShow={show}
            onHide={hide}
          />
          <Row
            items={items}
            isCopy
            listRef={(element) => {
              rowsRef.current[1] = element;
            }}
            active={tip?.isCopy ? tip.index : null}
            onShow={show}
            onHide={hide}
          />
        </div>
      </div>
    </div>
  );
}
