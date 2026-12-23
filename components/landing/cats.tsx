"use client";

import { useEffect, useRef, useState } from "react";
import { type Sign, drawCloud, drawSign, drawSmoke } from "./cat-fight";
import { type CatLook, FRAMES, FRAME_WIDTH, RUN_FRAMES } from "./cat-sprites";
import { CatStrip } from "./cat-strip";
import { noise } from "./noise";

export type Cat = { name: string; look: CatLook };

type CatsProps = {
  cats: readonly Cat[];
  /** Above the loading bar, such as "Loading Yassir's portfolio". */
  loadingText: string;
  isPlaying: boolean;
  /** Scrolling on to the rest of the page. The cats fade out, still flying. */
  isAway: boolean;
};

type Point = { x: number; y: number };
type Puff = Point & { vx: number; vy: number; born: number; life: number; size: number; color: string };
/** Smoke, or a star or exclamation mark, knocked out of a fight. */
type Dust = Omit<Puff, "color"> & { sign?: Sign };
type Fight = Point & { pair: [Flyer, Flyer]; born: number; life: number; shed: number };

type Flyer = Point & {
  /** Direction of travel. Together they are always 1 long. */
  dx: number;
  dy: number;
  /** Cruising speed compared to the others. */
  pace: number;
  /** Extra speed after a big one. Wears off. */
  boost: number;
  /** Shown at this size. Larger during the opening. */
  scale: number;
  facing: 1 | -1;
  angle: number;
  /** Done with the opening, and drifting like a DVD logo. */
  isFree: boolean;
  /** Has slipped behind the text and the keyboard. */
  isBehind: boolean;
  /** Rolling around in a dust cloud with another cat. */
  isFighting: boolean;
  /** Won't get into another fight until this moment. */
  truce: number;
  trail: (Point & { angle: number; born: number; id: number })[];
  trailLength: number;
};

const rainbow = ["#ff4d4d", "#ff9f2e", "#ffe03a", "#4ade5b", "#3fa9ff", "#a06bff"];
/** The rainbow as stripes from top to bottom, for the loading bar. */
const rainbowStripes = `linear-gradient(${rainbow
  .map((color, i) => `${color} ${(i * 100) / rainbow.length}% ${((i + 1) * 100) / rainbow.length}%`)
  .join(", ")})`;
const rainbowParts = rainbow.map((color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)));
const RAINBOW_SECONDS = 1.6;

/**
 * The opening, in seconds. The cats sit together and introduce themselves from left
 * to right, each with a hop. Then they spiral outward and wipe the page open.
 */
const BEFORE_HELLO = 0.35;
const HELLO = 0.6;
/** How long the hop itself takes. */
const HOP = 0.36;
/** How long the label stays up: a moment past the hop, but gone before the next cat's turn. */
const LABEL = 0.55;
const AFTER_HELLO = 0.2;
const SPIRAL = 3;
/**
 * The last cat waits to say hello until the page has loaded, so a full loading bar
 * means the page is ready. It waits this many seconds at most.
 */
const MOST_WAIT = 4;
/** How long the cats sit together, which grows with the number of cats. */
export const huddleSeconds = (count: number) => BEFORE_HELLO + count * HELLO + AFTER_HELLO;
/** From takeoff until the greeting gets typed. By then its part of the page is open. */
export const TYPING_AFTER_TAKEOFF = 1.8;
/** Turning speed of the spiral, in radians per second. */
const TURN = 2.2;
/** How long the cats leave each other alone after a fight, in seconds. Just enough to get away. */
const TRUCE = 2;
/** Two cats bump when their middles are this close, in cat pixels. About the size of a whole cat. */
const BUMP = { x: 26, y: 17 };
/** Drawings per second of a fight. Low, like a hand-drawn cartoon. */
const FIGHT_RATE = 9;
/** How much larger the cats are at the start. */
const CLOSE_UP = 2;
/** Matches --color-background. */
const DARK = [7, 12, 22];

const random = (from: number, to: number) => from + Math.random() * (to - from);
/** From -1 for the first cat to 1 for the last. */
const leanOf = (i: number, count: number) => (count > 1 ? (2 * i) / (count - 1) - 1 : 0);
/**
 * The cats open the page: they introduce themselves in the middle of a dark screen
 * and spiral outward, wiping it away with their rainbows. After that they drift around in the
 * background like a DVD logo, bouncing off the edges. Two that bump into each other
 * get into a cartoon fight. Hovering a cat stops it and shows its name; clicking it
 * sets off a big one. Movement is written straight to
 * the page, never through React state.
 */
export function Cats({ cats, loadingText, isPlaying, isAway }: CatsProps) {
  const coverRef = useRef<HTMLCanvasElement>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const fightsRef = useRef<HTMLCanvasElement>(null);
  const skipRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barParts = useRef<(HTMLSpanElement | null)[]>([]);
  const bodies = useRef<(HTMLDivElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const flyers = useRef<Flyer[]>([]);
  const isOpen = useRef(false);
  const petted = useRef<number | null>(null);
  const launch = useRef<(i: number) => void>(() => {});
  const [named, setNamed] = useState<number | null>(null);
  /** The loading bar and the hint during the opening. They aren't on the page at any other time. */
  const [skipHint, setSkipHint] = useState<{ text: string; top: number; width: number } | null>(null);

  useEffect(() => {
    const cover = coverRef.current;
    const sky = skyRef.current;
    const ring = fightsRef.current;
    const coverContext = cover?.getContext("2d");
    const context = sky?.getContext("2d");
    const ringContext = ring?.getContext("2d");
    if (!cover || !sky || !ring || !coverContext || !context || !ringContext) return;

    let [width, height, pixel] = [0, 0, 2];
    const measure = () => {
      width = sky.offsetWidth;
      height = sky.offsetHeight;
      pixel = (bodies.current[0]?.offsetWidth ?? FRAME_WIDTH * 2) / FRAME_WIDTH;
      sky.width = ring.width = Math.ceil(width / pixel);
      sky.height = ring.height = Math.ceil(height / pixel);
    };
    /** Keeps a point far enough from the edges for a whole cat to fit. */
    const margin = () => ({ x: pixel * 13, y: pixel * 9 });

    const draw = (i: number, frame: number) => {
      const cat = flyers.current[i];
      const body = bodies.current[i];
      const strip = body?.querySelector("canvas");
      if (!body || !strip) return;
      const holder = body.parentElement!;
      holder.style.transform = `translate3d(${cat.x}px, ${cat.y}px, 0)`;
      holder.toggleAttribute("data-behind", cat.isBehind);
      holder.toggleAttribute("data-fighting", cat.isFighting);
      body.style.transform = `rotate(${cat.angle}rad) scale(${cat.facing * cat.scale}, ${cat.scale})`;
      strip.style.transform = `translateX(${(-100 * frame) / FRAMES}%)`;
    };
    /** Sitting, with a tail flick and a blink on each cat's own rhythm. */
    const sitting = (i: number, now: number) => {
      const beat = (now + i * 700) % 2600;
      return RUN_FRAMES + (beat < 180 ? 2 : beat > 1200 && beat < 1600 ? 1 : 0);
    };

    /** Sends a cat off on a diagonal, never too flat or too steep. */
    const setCourse = (cat: Flyer, x: number, y: number) => {
      const slope = random(0.5, 0.95);
      cat.dx = Math.sign(x || 1) * Math.cos(slope);
      cat.dy = Math.sign(y || 1) * Math.sin(slope);
    };

    measure();
    if (flyers.current.length !== cats.length) {
      flyers.current = cats.map(({ look }, i) => {
        const cat: Flyer = {
          // In a row along the bottom. This is where they stay with reduced motion.
          x: (width * (i + 0.5)) / cats.length,
          y: height - margin().y,
          dx: 0,
          dy: 0,
          pace: look.endsWith("Kitten") ? 1.2 : 0.9 + (i % 3) * 0.08,
          boost: 0,
          scale: 1,
          facing: i % 2 === 0 ? 1 : -1,
          angle: 0,
          isFree: isOpen.current,
          isBehind: true,
          isFighting: false,
          truce: 0,
          trail: [],
          trailLength: 0,
        };
        setCourse(cat, i % 2 === 0 ? 1 : -1, i % 4 < 2 ? -1 : 1);
        return cat;
      });
    }
    // Fights and the clock start over, for example after scrolling back up.
    for (const cat of flyers.current) {
      cat.isFighting = false;
      cat.truce = 0;
      cat.trail = [];
    }
    if (isPlaying || isOpen.current) cats.forEach((_, i) => draw(i, RUN_FRAMES));

    const resize = new ResizeObserver(() => {
      measure();
      const { x, y } = margin();
      flyers.current.forEach((cat, i) => {
        cat.x = Math.min(Math.max(cat.x, x), width - x);
        // Cats that never took off sit on the bottom edge. The others stay where they are.
        cat.y = isPlaying || isOpen.current ? Math.min(Math.max(cat.y, y), height - y) : height - y;
        draw(i, RUN_FRAMES);
      });
    });
    resize.observe(sky);
    if (!isPlaying) return () => resize.disconnect();

    let puffs: Puff[] = [];
    let dust: Dust[] = [];
    let fights: Fight[] = [];
    let clock = 0;

    /** Where the rainbow comes out. */
    const rear = ({ x, y, angle, facing, scale }: Flyer) => ({
      x: x - Math.cos(angle) * facing * scale * pixel * 9,
      y: y - Math.sin(angle) * facing * scale * pixel * 9,
    });
    const toot = (cat: Flyer, amount: number, force: number) => {
      const from = rear(cat);
      const heading = cat.angle + (cat.facing === 1 ? Math.PI : 0);
      for (let i = 0; i < amount; i++) {
        const direction = heading + random(-0.7, 0.7);
        const speed = random(0.3, 1) * force;
        puffs.push({
          ...from,
          vx: Math.cos(direction) * speed,
          vy: Math.sin(direction) * speed,
          born: clock,
          life: random(0.4, 1),
          size: Math.random() < 0.4 ? 3 : 2,
          color: rainbow[i % rainbow.length],
        });
      }
    };
    launch.current = (i) => {
      const cat = flyers.current[i];
      cat.boost = 5;
      toot(cat, 34, 260);
    };

    /** Turns a cat nose first. Going nearly straight up or down, it keeps facing the way it was. */
    const steer = (cat: Flyer, vx: number, vy: number, lean: number, seconds: number) => {
      if (Math.abs(vx) > Math.hypot(vx, vy) * 0.35) cat.facing = vx > 0 ? 1 : -1;
      const target = Math.atan2(vy * cat.facing, vx * cat.facing) * lean;
      const turn = Math.atan2(Math.sin(target - cat.angle), Math.cos(target - cat.angle));
      cat.angle += turn * Math.min(1, seconds * 8);
    };

    // --- The opening ---

    const fadeSkipHint = () => {
      if (skipRef.current) skipRef.current.style.opacity = "0";
    };
    /** Set here instead of in the stylesheet, so an old cached one can't hide a label or put it behind a cat. */
    const say = (i: number, isTalking: boolean) => {
      const label = labels.current[i];
      if (!label) return;
      label.style.visibility = isTalking ? "visible" : "hidden";
      const holder = label.parentElement;
      holder?.toggleAttribute("data-talking", isTalking);
      if (holder) holder.style.zIndex = isTalking ? "61" : "";
    };

    /** Seconds since the cats showed up. It runs faster once the visitor does anything. */
    let opening = 0;
    let rate = 1;
    const huddle = huddleSeconds(cats.length);
    /** Just before the last cat's hello. The opening holds here until the page has loaded. */
    const lastHello = BEFORE_HELLO + (cats.length - 1) * HELLO - 0.02;
    let isLoaded = document.readyState === "complete";
    const loaded = () => {
      isLoaded = true;
    };
    if (!isLoaded) window.addEventListener("load", loaded, { once: true });
    let waited = 0;
    const hurry = () => {
      if (rate > 1) return;
      rate = 5;
      fadeSkipHint();
      typeIn((huddle + TYPING_AFTER_TAKEOFF - opening) / rate);
    };
    /**
     * Moves the page's own entrance (the keyboard, the typing, the text under it) so the
     * typing starts in this many seconds. Keeps it in step with the cats when the script
     * starts late, or when the visitor is in a hurry.
     */
    const typeIn = (seconds: number) => {
      const entrance = (sky.closest("section")?.getAnimations({ subtree: true }) ?? []).filter(
        (animation): animation is CSSAnimation =>
          animation instanceof CSSAnimation && ["typed", "enter", "board-in", "key-in"].includes(animation.animationName),
      );
      const waits = entrance
        .filter(({ animationName }) => animationName === "typed")
        .map((animation) => Number(animation.effect?.getTiming().delay) - Number(animation.currentTime));
      const wait = Math.min(...waits);
      // Nothing to move once the typing has started.
      if (waits.length === 0 || wait <= 0) return;
      const shift = wait - Math.max(0, seconds) * 1000;
      for (const animation of entrance) animation.currentTime = Number(animation.currentTime) + shift;
    };
    const center = { x: width / 2, y: Math.min(height, window.innerHeight) / 2 };
    const farthest = Math.hypot(width, Math.max(center.y, height - center.y) * 2) / 2;
    const cell = width < 640 ? 3 : 4;
    const gapBetweenCats = (2 * Math.PI) / cats.length;
    const radiusAt = (time: number) => (time <= 0 ? 0 : farthest * 1.15 * (time / SPIRAL) ** 1.5);
    const thicknessAt = (radius: number) => Math.min(farthest * 0.11, radius * 0.4);
    const directionAt = (i: number, time: number) => Math.PI + i * gapBetweenCats + time * TURN;

    // Distance and direction of every square of the cover, so each frame only has to compare them.
    const columns = Math.ceil(width / cell);
    const lines = Math.ceil(height / cell);
    const distances = new Float32Array(columns * lines);
    const directions = new Float32Array(columns * lines);
    let image: ImageData | null = null;

    /**
     * The cats sit in an arc, like the rainbow they're about to make. They're as close
     * together as they can be with every label still fitting next to its neighbors.
     */
    const reach = Math.min(pixel * CLOSE_UP * 43, width / 2 - 50);
    const rise = reach * 0.5;
    const seatOf = (i: number) => {
      const place = leanOf(i, cats.length);
      return { x: center.x + place * reach, y: center.y + rise / 2 - rise * (1 - place * place) };
    };

    const startOpening = () => {
      cover.width = columns;
      cover.height = lines;
      for (let y = 0; y < lines; y++) {
        for (let x = 0; x < columns; x++) {
          const [fromX, fromY] = [(x + 0.5) * cell - center.x, (y + 0.5) * cell - center.y];
          distances[y * columns + x] = Math.hypot(fromX, fromY);
          directions[y * columns + x] = Math.atan2(fromY, fromX);
        }
      }
      image = coverContext.createImageData(columns, lines);
      paintCover();
      // From here on the script clears the cover, instead of the fallback in landing.css.
      cover.style.animation = "none";
      cover.style.background = "none";
      flyers.current.forEach((cat) => {
        cat.isBehind = false;
        cat.scale = CLOSE_UP;
      });
      typeIn(huddle + TYPING_AFTER_TAKEOFF);
      setSkipHint({
        text: window.matchMedia("(hover: none)").matches ? "Tap to skip" : "Click to skip",
        // Right under the arc: below the paws of the outer cats.
        top: center.y + rise / 2 + pixel * CLOSE_UP * 9 + 28,
        // About as wide as the arc, with room for the loading text on a phone.
        width: Math.min(Math.max(reach * 1.6, 280), width - 48),
      });
      for (const type of ["pointerdown", "keydown", "wheel", "touchmove"]) {
        window.addEventListener(type, hurry, { passive: true });
      }
    };
    const stopHurrying = () => {
      for (const type of ["pointerdown", "keydown", "wheel", "touchmove"]) window.removeEventListener(type, hurry);
    };
    const finishOpening = () => {
      if (isOpen.current) return;
      isOpen.current = true;
      cover.style.display = "none";
      stopHurrying();
      setSkipHint(null);
      labels.current.forEach((_, i) => say(i, false));
      for (const cat of flyers.current) {
        cat.isFree = true;
        cat.scale = 1;
      }
      goBehind();
    };

    /**
     * Each cat leaves a rainbow behind, and everything inside of it is open. So for
     * every square: how far out was the last cat that came by in this direction?
     */
    const paintCover = () => {
      if (!image) return;
      const time = opening - huddle;
      const lead = directionAt(0, time);
      const { data } = image;
      for (let i = 0; i < distances.length; i++) {
        const behind = (lead - directions[i]) % gapBetweenCats;
        const radius = radiusAt(time - (behind < 0 ? behind + gapBetweenCats : behind) / TURN);
        const inside = radius - distances[i];
        const thickness = thicknessAt(radius);
        const at = i * 4;
        if (inside <= 0) {
          [data[at], data[at + 1], data[at + 2]] = DARK;
          data[at + 3] = 255;
        } else if (inside < thickness) {
          [data[at], data[at + 1], data[at + 2]] = rainbowParts[Math.floor((inside / thickness) * rainbow.length)];
          // The last band crumbles, so the page doesn't start with a hard line.
          data[at + 3] = inside > thickness * 0.8 && noise(i) < (inside / thickness - 0.8) * 5 ? 0 : 255;
        } else {
          data[at + 3] = 0;
        }
      }
      coverContext.putImageData(image, 0, 0);
      paintPuffs(coverContext, cell);
    };

    const open = (seconds: number, now: number) => {
      const wasSitting = opening < huddle;
      let step = seconds * rate;
      // Tapping to skip doesn't wait for anything.
      const isWaiting = !isLoaded && rate === 1 && waited < MOST_WAIT && opening + step >= lastHello;
      if (isWaiting) {
        waited += seconds;
        step = Math.max(0, lastHello - opening);
        // The typing waits too. It's still under the cover, so moving it doesn't show.
        typeIn(huddle + TYPING_AFTER_TAKEOFF - opening - step);
      }
      barRef.current?.toggleAttribute("data-waiting", isWaiting);
      opening += step;
      const time = opening - huddle;

      let hopped = 0;
      flyers.current.forEach((cat, i) => {
        if (cat.isFree) {
          hopped++;
          return;
        }
        const seat = seatOf(i);
        // Its own moment in the introductions, from 0 to HELLO.
        const hello = opening - BEFORE_HELLO - i * HELLO;
        say(i, hello >= 0 && hello < LABEL);
        // Its part of the loading bar fills at the top of its hop.
        barParts.current[i]?.toggleAttribute("data-filled", hello >= HOP / 2);
        if (hello >= HOP / 2) hopped++;
        if (time <= 0) {
          const hop = hello > 0 && hello < HOP ? Math.sin((hello / HOP) * Math.PI) : 0;
          cat.x = seat.x;
          cat.y = seat.y - hop * pixel * CLOSE_UP * 5;
          draw(i, sitting(i, now));
          return;
        }
        if (wasSitting) toot(cat, 26, 240);

        // Out of the seat and onto the spiral, riding on the rainbow's front.
        const radius = radiusAt(time) - thicknessAt(radiusAt(time)) / 2;
        const direction = directionAt(i, time);
        const share = Math.min(1, time / 0.7);
        const ease = share * share * (3 - 2 * share);
        const x = seat.x + (center.x + Math.cos(direction) * radius - seat.x) * ease;
        const y = seat.y + (center.y + Math.sin(direction) * radius - seat.y) * ease;
        const [vx, vy] = [x - cat.x, y - cat.y];
        [cat.x, cat.y] = [x, y];
        cat.scale = CLOSE_UP - (CLOSE_UP - 1) * Math.min(1, radius / (Math.min(width, height) / 2));
        steer(cat, vx, vy, 1, seconds * rate);

        const { x: left, y: top } = margin();
        if (x < left || x > width - left || y < top || y > height - top) {
          // Reached the edge of the page: from here on it's a DVD logo, still a bit fast.
          cat.isFree = true;
          cat.boost = 4;
          cat.scale = 1;
          cat.x = Math.min(Math.max(x, left), width - left);
          cat.y = Math.min(Math.max(y, top), height - top);
          setCourse(cat, x < left ? 1 : x > width - left ? -1 : vx, y < top ? 1 : y > height - top ? -1 : vy);
        }
        draw(i, Math.floor(now / 80 + i) % RUN_FRAMES);
      });

      const count = `${hopped}/${cats.length}`;
      if (countRef.current && countRef.current.textContent !== count) countRef.current.textContent = count;
      loadingRef.current?.toggleAttribute("data-ready", hopped === cats.length);

      paintCover();
      // The hint makes way for the rainbows.
      if (time > 0) fadeSkipHint();
      // The rainbow has to be past the farthest corner in every direction.
      const last = radiusAt(time - gapBetweenCats / TURN);
      if (last - thicknessAt(last) > farthest) finishOpening();
    };

    // --- Drifting around ---

    const fly = (cat: Flyer, seconds: number) => {
      const speed = (30 + Math.min(width, height) * 0.05) * cat.pace * (1 + cat.boost);
      cat.boost *= Math.exp(-1.6 * seconds);
      cat.x += cat.dx * speed * seconds;
      cat.y += cat.dy * speed * seconds;

      const { x: left, y: top } = margin();
      const hitsSide = cat.x < left || cat.x > width - left;
      const hitsTop = cat.y < top || cat.y > height - top;
      if (hitsSide) cat.dx = Math.abs(cat.dx) * (cat.x < left ? 1 : -1);
      if (hitsTop) cat.dy = Math.abs(cat.dy) * (cat.y < top ? 1 : -1);
      cat.x = Math.min(Math.max(cat.x, left), width - left);
      cat.y = Math.min(Math.max(cat.y, top), height - top);
      if (hitsSide || hitsTop) {
        // Everyone waits for the DVD logo to hit the corner.
        const isCorner =
          Math.min(cat.x, width - cat.x) - left < 10 && Math.min(cat.y, height - cat.y) - top < 10;
        toot(cat, isCorner ? 60 : 6, isCorner ? 320 : 70);
      }
      // Leans into it, without going all the way nose up or nose down.
      steer(cat, cat.dx, cat.dy, 0.5, seconds);

      // One slice of rainbow for every pixel traveled.
      const from = rear(cat);
      const last = cat.trail.at(-1);
      const distance = last ? Math.hypot(from.x - last.x, from.y - last.y) : 0;
      const slices = last ? Math.min(40, Math.floor(distance / pixel)) : 1;
      for (let i = 1; i <= slices; i++) {
        const share = last ? (i * pixel) / distance : 1;
        cat.trail.push({
          x: last ? last.x + (from.x - last.x) * share : from.x,
          y: last ? last.y + (from.y - last.y) * share : from.y,
          angle: Math.atan2(cat.dy, cat.dx) + (cat.dx < 0 ? Math.PI : 0),
          born: clock,
          id: cat.trailLength++,
        });
      }
    };

    // --- Fighting ---

    /** Knocks something out of the cloud, in any direction. */
    const knock = ({ x, y }: Point, amount: number, force: number, sign?: Sign) => {
      for (let i = 0; i < amount; i++) {
        const direction = random(0, 2 * Math.PI);
        const [across, down] = [Math.cos(direction), Math.sin(direction)];
        const speed = random(0.5, 1) * force;
        dust.push({
          x: x + across * pixel * 12,
          y: y + down * pixel * 10,
          vx: across * speed,
          vy: down * speed,
          born: clock,
          life: random(0.5, 0.9),
          size: random(3, 5.5),
          sign,
        });
      }
    };

    const startFights = () => {
      const isReady = (cat: Flyer, i: number) =>
        cat.isFree && cat.isBehind && !cat.isFighting && cat.truce <= clock && petted.current !== i;
      flyers.current.forEach((cat, i) => {
        const other = flyers.current.find(
          (other, j) =>
            j > i &&
            isReady(cat, i) &&
            isReady(other, j) &&
            Math.abs(cat.x - other.x) < BUMP.x * pixel &&
            Math.abs(cat.y - other.y) < BUMP.y * pixel,
        );
        if (!other) return;
        cat.isFighting = other.isFighting = true;
        const fight: Fight = {
          x: (cat.x + other.x) / 2,
          y: (cat.y + other.y) / 2,
          pair: [cat, other],
          born: clock,
          // Longer than RAINBOW_SECONDS, so their old rainbows are gone when they take off again.
          life: random(2, 2.8),
          shed: 0,
        };
        fights.push(fight);
        knock(fight, 4, 150, "star");
      });
    };

    const brawl = (fight: Fight) => {
      const age = clock - fight.born;
      // The whole cloud stays on the page.
      const room = pixel * 18;
      fight.x = Math.min(Math.max(fight.x, room), width - room);
      fight.y = Math.min(Math.max(fight.y, room), height - room);

      if (age >= fight.life) {
        // Flung out on opposite sides.
        const side = Math.random() < 0.5 ? 1 : -1;
        const up = Math.random() < 0.5 ? 1 : -1;
        fight.pair.forEach((cat, i) => {
          const way = i === 0 ? 1 : -1;
          cat.isFighting = false;
          cat.truce = clock + TRUCE;
          cat.boost = 4;
          setCourse(cat, side * way, up * way);
          cat.x = fight.x + cat.dx * pixel * 10;
          cat.y = fight.y + cat.dy * pixel * 10;
          cat.facing = cat.dx > 0 ? 1 : -1;
          cat.angle = 0;
          toot(cat, 14, 180);
        });
        knock(fight, 14, 130);
        knock(fight, 5, 220, "star");
        return;
      }

      // A new pose for every drawing: somewhere around the cloud, with the head or the tail out.
      const step = Math.floor(age * FIGHT_RATE);
      fight.pair.forEach((cat, i) => {
        const chance = noise(step * 2 + i + fight.born);
        const direction = step * 1.9 + i * Math.PI + chance;
        const reach = pixel * (8 + chance * 4);
        cat.x = fight.x + Math.cos(direction) * reach;
        cat.y = fight.y + Math.sin(direction) * reach;
        cat.facing = chance < 0.7 ? 1 : -1;
        cat.angle = direction;
      });
      if (step > fight.shed) {
        fight.shed = step;
        knock(fight, 1, 70);
        if (step % 2 === 0) knock(fight, 1, 130, step % 6 === 0 ? "bang" : "star");
      }
    };

    const paintFights = () => {
      ringContext.clearRect(0, 0, ring.width, ring.height);
      for (const { x, y, born, life, size, sign } of dust) {
        const left = 1 - (clock - born) / life;
        if (!sign) drawSmoke(ringContext, x / pixel, y / pixel, size * left);
        // Blinks a few times before it's gone.
        else if (left > 0.35 || Math.floor(left * 20) % 2 === 0) {
          drawSign(ringContext, x / pixel, y / pixel, sign, sign === "star" ? "#dec41c" : "#ff6b5e");
        }
      }
      for (const { x, y, born } of fights) {
        const age = clock - born;
        // Puffs up a bit too far, and then settles.
        const size = age < 0.15 ? 0.3 + (age / 0.15) * 0.9 : Math.max(1, 1.2 - (age - 0.15));
        drawCloud(ringContext, x / pixel, y / pixel, size, Math.floor(age * FIGHT_RATE));
      }
    };

    /**
     * Moves the cats to the background once the page is open. Any that are in front of
     * the text or the keyboard at that moment fade out first, so they don't blink away.
     */
    const goBehind = () => {
      const page = sky.getBoundingClientRect();
      const boxes = [...(sky.closest("section")?.querySelectorAll(".hero-text, .board") ?? [])].map((element) =>
        element.getBoundingClientRect(),
      );
      const { x: halfWidth, y: halfHeight } = margin();
      flyers.current.forEach((cat, i) => {
        const [x, y] = [cat.x + page.left, cat.y + page.top];
        const isInFront = boxes.some(
          ({ left, right, top, bottom }) =>
            x > left - halfWidth && x < right + halfWidth && y > top - halfHeight && y < bottom + halfHeight,
        );
        const holder = bodies.current[i]?.parentElement;
        if (!isInFront || !holder) {
          cat.isBehind = true;
          return;
        }
        holder.animate({ opacity: 0 }, 250).onfinish = () => {
          cat.isBehind = true;
          holder.toggleAttribute("data-behind", true);
          holder.animate({ opacity: [0, 0.75] }, 500);
        };
      });
    };

    const paintPuffs = (target: CanvasRenderingContext2D, unit: number) => {
      for (const { x, y, born, life, size, color } of puffs) {
        const side = Math.max(1, Math.round(size * (1 - (clock - born) / life)));
        target.fillStyle = color;
        target.fillRect(Math.round(x / unit - side / 2), Math.round(y / unit - side / 2), side, side);
      }
    };
    const paintSky = () => {
      context.clearRect(0, 0, sky.width, sky.height);
      for (const cat of flyers.current) {
        for (const { x, y, angle, born, id } of cat.trail) {
          const left = 1 - (clock - born) / RAINBOW_SECONDS;
          // The bands step up and down, like the classic rainbow cat.
          const wave = Math.floor(id / 7) % 2 === 0 ? 0.5 : -0.5;
          rainbow.forEach((color, band) => {
            if (noise(id * 6 + band) > left * 2.2) return;
            const offset = (band - 2.5) * 1.25 + wave;
            context.fillStyle = color;
            context.fillRect(
              Math.round(x / pixel - Math.sin(angle) * offset - 0.5),
              Math.round(y / pixel + Math.cos(angle) * offset - 0.5),
              2,
              2,
            );
          });
        }
      }
      paintPuffs(context, pixel);
    };

    if (!isOpen.current) startOpening();
    let before = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const seconds = Math.min(0.05, Math.max(0, now - before) / 1000);
      before = now;
      clock += seconds;

      puffs = puffs.filter(({ born, life }) => clock - born < life);
      dust = dust.filter(({ born, life }) => clock - born < life);
      for (const puff of [...puffs, ...dust]) {
        puff.x += puff.vx * seconds;
        puff.y += puff.vy * seconds;
        puff.vx *= 1 - 2.5 * seconds;
        puff.vy *= 1 - 2.5 * seconds;
      }

      if (!isOpen.current) open(seconds, now);

      startFights();
      fights.forEach(brawl);
      fights = fights.filter(({ pair }) => pair[0].isFighting);

      flyers.current.forEach((cat, i) => {
        if (!cat.isFree) return;
        if (petted.current === i) {
          cat.angle = 0;
          draw(i, sitting(i, now));
        } else if (cat.isFighting) {
          draw(i, Math.floor(now / 60 + i) % RUN_FRAMES);
        } else {
          fly(cat, seconds);
          draw(i, Math.floor(now / 130 + i) % RUN_FRAMES);
        }
        cat.trail = cat.trail.filter(({ born }) => clock - born < RAINBOW_SECONDS);
      });
      paintSky();
      paintFights();
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("load", loaded);
      launch.current = () => {};
      // Scrolled away in the middle of the opening: don't keep the page covered.
      finishOpening();
    };
  }, [cats, isPlaying]);

  const nameTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(nameTimer.current), []);

  const pet = (i: number | null) => {
    if (!isOpen.current && isPlaying) return;
    window.clearTimeout(nameTimer.current);
    // Its rainbow starts over when it takes off again.
    if (i !== null && flyers.current[i]) flyers.current[i].trail = [];
    petted.current = i;
    setNamed(i);
  };
  const poke = (event: React.PointerEvent, i: number) => {
    const takeOff = () => {
      pet(null);
      launch.current(i);
    };
    if (event.pointerType === "mouse") return takeOff();
    // There is no hover on a touch screen, so the name comes first and the takeoff after.
    pet(i);
    nameTimer.current = window.setTimeout(takeOff, 1800);
  };

  return (
    <div aria-hidden="true" className="cats" data-away={isAway || undefined}>
      <canvas ref={coverRef} className="cat-cover" />
      <canvas ref={skyRef} className="cat-rainbows" />
      {skipHint && (
        <div
          ref={skipRef}
          style={{
            position: "absolute",
            top: skipHint.top,
            width: "100%",
            zIndex: 55,
            textAlign: "center",
            opacity: 0.85,
            transition: "opacity 0.3s",
          }}
        >
          <div
            ref={loadingRef}
            className="cat-loading"
            style={{ width: skipHint.width, "--rainbow": rainbowStripes } as React.CSSProperties}
          >
            <p className="cat-loading-text">
              <span className="cat-loading-label">
                <span className="cat-loading-busy">{loadingText}</span>
                <span className="cat-loading-done">Ready!</span>
              </span>
              <span ref={countRef}>0/{cats.length}</span>
            </p>
            <div ref={barRef} className="cat-bar">
              {cats.map((_, i) => (
                <span
                  key={i}
                  ref={(element) => {
                    barParts.current[i] = element;
                  }}
                  className="cat-bar-part"
                />
              ))}
            </div>
          </div>
          <p className="text-muted text-sm">{skipHint.text}</p>
        </div>
      )}
      {cats.map(({ name, look }, i) => (
        <div key={i} className="cat" data-named={named === i || undefined}>
          {named === i && <NameTag name={name} />}
          {/* Hidden here too, so it can't flash before the styles have loaded. */}
          <span
            ref={(element) => {
              labels.current[i] = element;
            }}
            className="cat-name cat-hello"
            // The outer cats lean their labels outward, away from their neighbors.
            style={{ visibility: "hidden", "--lean": leanOf(i, cats.length) } as React.CSSProperties}
          >
            I&apos;m {name}
          </span>
          <div
            ref={(element) => {
              bodies.current[i] = element;
            }}
            className="cat-body"
            onPointerEnter={(event) => event.pointerType === "mouse" && pet(i)}
            onPointerLeave={(event) => event.pointerType === "mouse" && pet(null)}
            onPointerDown={(event) => poke(event, i)}
          >
            <div className="cat-frame">
              <CatStrip look={look} />
            </div>
          </div>
        </div>
      ))}
      {/* After the cats, so the clouds cover them. */}
      <canvas ref={fightsRef} className="cat-fights" />
    </div>
  );
}

/** Sits above the cat, and moves over or below when it would leave the page. */
function NameTag({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tag = ref.current;
    const page = tag?.closest(".cats")?.getBoundingClientRect();
    const cat = tag?.parentElement?.getBoundingClientRect();
    if (!tag || !page || !cat) return;
    const [half, space] = [tag.offsetWidth / 2, 8];
    const middle = Math.min(Math.max(cat.left, page.left + half + space), page.right - half - space);
    const isTooHigh = tag.getBoundingClientRect().top < page.top + space;
    tag.style.transform = `translate(${middle - cat.left - half}px, ${isTooHigh ? "calc(100% + var(--pixel) * 22)" : "0"})`;
  }, [name]);

  return (
    <span ref={ref} className="cat-name">
      I&apos;m {name}
    </span>
  );
}
