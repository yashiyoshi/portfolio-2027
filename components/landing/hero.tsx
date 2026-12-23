"use client";

import {
  LazyMotion,
  MotionConfig,
  animate,
  domAnimation,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Cat, Cats, TYPING_AFTER_TAKEOFF, huddleSeconds } from "./cats";
import { Key } from "./key";
import { type KeySpec, type Tool, buildKeyboard, codeFor, hasLogo } from "./layout";
import { Stars } from "./stars";

/** Keep in step with .typed in landing.css. */
const TYPE_DELAY = 900;
const TYPE_STEP = 85;

/** How long the keyboard is left alone before it starts showing tools by itself. */
const IDLE_AFTER = 4000;
const IDLE_STEP = 2600;

type HeroProps = {
  greeting: string;
  firstName: string;
  tools: Tool[];
  cats: readonly Cat[];
  /** Above the loading bar during the cats' opening. */
  loadingText: string;
  /** Goes in the top right corner. */
  corner?: React.ReactNode;
  /** The offer and buttons. */
  children: React.ReactNode;
};

type Screen = { title: string; detail: string };
const welcome: Screen = { title: "Press any key", detail: "The logos are tools I work with" };

const none: ReadonlySet<string> = new Set();
const withKey = (set: ReadonlySet<string>, code: string) => (set.has(code) ? set : new Set(set).add(code));
const withoutKey = (set: ReadonlySet<string>, code: string) => {
  if (!set.has(code)) return set;
  const next = new Set(set);
  next.delete(code);
  return next;
};

/** The words of a line, each with the position of its first letter. */
function splitWords(line: string) {
  return [...line.matchAll(/\S+/g)].map((match) => ({ word: match[0], start: match.index }));
}

/**
 * The landing page: a keyboard that types the greeting, then plays with whoever
 * is there. It reacts to the mouse, to touch and to the visitor's own keyboard,
 * and shows off a tool now and then when left alone.
 */
export function Hero({ greeting, firstName, tools, cats, loadingText, corner, children }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const lastTouched = useRef(0);
  const typed = useRef("");

  const reducedMotion = useReducedMotion();
  const isInView = useInView(heroRef, { amount: 0.35 });
  const isMostlyInView = useInView(heroRef, { amount: 0.65 });
  const isOnScreen = useInView(heroRef);

  const [held, setHeld] = useState(none);
  const [hovered, setHovered] = useState<string | null>(null);
  const [lit, setLit] = useState(none);
  const [screen, setScreen] = useState(welcome);

  const { layout, assigned } = useMemo(() => buildKeyboard(tools), [tools]);
  const nameCodes = useMemo(
    () => [...firstName].map(codeFor).filter((code): code is string => code !== undefined),
    [firstName],
  );

  const showTool = useCallback(
    (code: string) => {
      const tool = assigned.get(code);
      if (tool) setScreen({ title: tool.name, detail: tool.usedIn });
      return tool !== undefined;
    },
    [assigned],
  );

  const tap = useCallback((code: string, duration = 120) => {
    setHeld((set) => withKey(set, code));
    window.setTimeout(() => setHeld((set) => withoutKey(set, code)), duration);
  }, []);

  /** Sends a wave of bouncing keys out from one key. */
  const ripple = useCallback(
    (from: Element | null | undefined) => {
      if (!from || reducedMotion || !boardRef.current) return;
      const center = (element: Element) => {
        const { left, top, width, height } = element.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2 };
      };
      const origin = center(from);
      // Measure everything first, so the browser only lays the page out once.
      const keys = [...boardRef.current.querySelectorAll("[data-key]")].map((element) => {
        const { x, y } = center(element);
        return { element, distance: Math.hypot(x - origin.x, y - origin.y) };
      });
      for (const { element, distance } of keys) {
        if (element === from) continue;
        const lift = 34 * Math.max(0.15, 1 - distance / 700);
        animate(element, { z: [0, lift, 0] }, { duration: 0.5, delay: distance / 1400, ease: "easeOut" });
      }
    },
    [reducedMotion],
  );

  const findKey = useCallback(
    (code: string) =>
      [...(boardRef.current?.querySelectorAll(`[data-key="${code}"]`) ?? [])].find(
        (element) => element.getClientRects().length > 0,
      ),
    [],
  );

  // The typing itself is CSS. Each letter presses its key as it appears.
  const characters = [...`${greeting} ${firstName}.`];
  const nameStart = greeting.length + 1;
  const takeoff = huddleSeconds(cats.length) * 1000;
  const typingTime = (cats.length > 0 ? takeoff + TYPING_AFTER_TAKEOFF * 1000 : TYPE_DELAY) + characters.length * TYPE_STEP;

  const onLetter = (event: React.AnimationEvent, index: number) => {
    if (event.animationName !== "typed") return;
    const code = codeFor(characters[index]);
    if (!code) return;
    tap(code, 110);
    if (index >= nameStart && index < characters.length - 1) setLit((set) => withKey(set, code));
  };

  // Lights up the whole name at the end, in case the page was slow to start.
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setLit(new Set(nameCodes));
        ripple(findKey("Space") ?? findKey(nameCodes[0]));
      },
      reducedMotion ? 0 : typingTime,
    );
    return () => window.clearTimeout(timer);
  }, [nameCodes, typingTime, reducedMotion, ripple, findKey]);

  // The visitor's own keyboard. It only listens, so shortcuts and scrolling still work.
  useEffect(() => {
    if (!isInView) return;

    const down = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (target.closest("input, textarea, select, dialog, [contenteditable]")) return;
      lastTouched.current = Date.now();
      setHeld((set) => withKey(set, event.code));
      if (event.key === "Enter") ripple(findKey("Enter"));
      if (event.key === "Backspace") typed.current = typed.current.slice(0, -1);
      else if (event.key.length === 1) typed.current = (typed.current + event.key).slice(-20);
      else return;
      setScreen(typed.current.trim() ? { title: `> ${typed.current}`, detail: "Nice typing" } : welcome);
    };
    const up = (event: KeyboardEvent) => setHeld((set) => withoutKey(set, event.code));
    const releaseAll = () => setHeld(none);

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", releaseAll);
    return () => {
      releaseAll();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", releaseAll);
    };
  }, [isInView, ripple, findKey]);

  // Left alone, it presses a logo every few seconds and shows where it was used.
  useEffect(() => {
    if (!isInView || reducedMotion) return;
    const codes = [...assigned].filter(([, tool]) => hasLogo(tool)).map(([code]) => code);
    if (codes.length === 0) return;

    const startedAt = Date.now();
    let next = 0;
    const timer = window.setInterval(() => {
      const quietSince = Math.max(lastTouched.current, startedAt + typingTime - IDLE_AFTER / 2);
      if (document.hidden || Date.now() - quietSince < IDLE_AFTER) return;
      typed.current = "";
      // Steps of 5 hop around the board instead of running along a row.
      const code = codes[(next++ * 5 + Math.floor(next / codes.length)) % codes.length];
      tap(code, 700);
      showTool(code);
    }, IDLE_STEP);
    return () => window.clearInterval(timer);
  }, [isInView, reducedMotion, assigned, typingTime, tap, showTool]);

  const onHover = useCallback(
    (code: string | null) => {
      lastTouched.current = Date.now();
      setHovered(code);
      if (code) showTool(code);
    },
    [showTool],
  );
  const onPress = useCallback(
    (code: string, key: HTMLElement) => {
      lastTouched.current = Date.now();
      tap(code, 160);
      showTool(code);
      ripple(key);
    },
    [tap, showTool, ripple],
  );

  // The board leans toward the mouse, and tips away as the page scrolls.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18 };
  const leanX = useSpring(mouseX, spring);
  const leanY = useSpring(mouseY, spring);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const moves = reducedMotion ? 0 : 1;
  const rotateX = useTransform(() => 36 - leanY.get() * 7 + scrollYProgress.get() * 34 * moves);
  const rotateY = useTransform(() => leanX.get() * 8);
  const boardY = useTransform(scrollYProgress, [0, 1], [0, -60 * moves]);
  const boardOpacity = useTransform(scrollYProgress, [0.45, 0.9], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 160 * moves]);
  const textOpacity = useTransform(scrollYProgress, [0.1, 0.6], [1, 0]);
  const knob = useTransform(scrollYProgress, [0, 1], [-60, 260]);

  const onPointerMove = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse" || reducedMotion) return;
    mouseX.set(event.clientX / window.innerWidth - 0.5);
    mouseY.set(event.clientY / window.innerHeight - 0.5);
  };
  const onPointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const renderKey = (spec: KeySpec, order: number, id: string) => (
    <Key
      key={id}
      {...spec}
      order={order}
      isDown={held.has(spec.code) || hovered === spec.code}
      isLit={lit.has(spec.code) && !spec.tool}
      onHover={onHover}
      onPress={onPress}
    />
  );

  const spec = (code: string, width = 1): KeySpec => ({
    code,
    legend: code.replace(/^(Key|Digit)/, ""),
    width,
    tool: assigned.get(code),
  });

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <section ref={heroRef} aria-label="Introduction" data-cats={cats.length > 0 || undefined} className="hero" style={{ "--takeoff": `${takeoff}ms` } as React.CSSProperties} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
          <Stars isPlaying={isInView && !reducedMotion} />
          <m.div className="hero-text" style={{ y: textY, opacity: textOpacity }}>
            <h1 className="hero-title">
              <span className="sr-only">{characters.join("")}</span>
              <span aria-hidden="true">
                {splitWords(characters.join("")).map(({ word, start }) => (
                  <span key={start}>
                    {start > 0 && " "}
                    <span className="whitespace-nowrap">
                      {[...word].map((character, i) => {
                        const index = start + i;
                        const isName = index >= nameStart && index < characters.length - 1;
                        return (
                          <span
                            key={index}
                            className={`typed ${isName ? "typed-name" : ""}`}
                            style={{ "--c": index } as React.CSSProperties}
                            onAnimationStart={(event) => onLetter(event, index)}
                          >
                            {character}
                          </span>
                        );
                      })}
                    </span>
                  </span>
                ))}
                <span className="caret" />
              </span>
            </h1>
            {children}
          </m.div>

          <m.div ref={boardRef} aria-hidden="true" className="board-stage" style={{ y: boardY, opacity: boardOpacity }}>
            <div className="board-glow" />
            <div className="board-entrance">
              <m.div className="board" style={{ rotateX, rotateY }}>
                <div className="board-top">
                  <div className="board-screen">
                    <p key={screen.title} className="board-screen-title">
                      {screen.title}
                    </p>
                    <p className="board-screen-detail">{screen.detail}</p>
                  </div>
                  <m.div className="board-knob" style={{ rotate: knob }} />
                </div>

                <div className="board-full">
                  {layout.map((row, y) => (
                    <div key={y} className="board-row">
                      {row.map((key, x) => renderKey(key, x + y * 2, key.code))}
                    </div>
                  ))}
                </div>

                {/* Phones get a small pad: the name, the logos, then the names without one. */}
                <div className="board-pad">
                  <div className="board-row">{nameCodes.map((code, i) => renderKey(spec(code), i, `${code}-${i}`))}</div>
                  <div className="board-row">
                    {[...assigned].map(([code, tool], i) => renderKey(spec(code, hasLogo(tool) ? 1 : 2), 3 + i / 2, code))}
                  </div>
                </div>
              </m.div>
            </div>
          </m.div>

          {corner}
          {cats.length > 0 && <Cats cats={cats} loadingText={loadingText} isPlaying={isOnScreen && !reducedMotion} isAway={!isMostlyInView} />}
        </section>
      </MotionConfig>
    </LazyMotion>
  );
}
