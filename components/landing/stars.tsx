import { ShootingStar } from "./shooting-star";

/**
 * A few pixel stars behind the landing page. It also covers the page's grid there,
 * and fades out at the bottom, where the grid takes over (.stars in landing.css).
 */
const COLUMNS = 7;
const ROWS = 5;

/** Whole numbers only, so the server and every browser come up with the same sky. */
function* numbers(seed: number) {
  let value = seed;
  while (true) {
    value = (value * 48271) % 2147483647;
    yield value;
  }
}

const next = numbers(2027);
const roll = (max: number) => next.next().value! % max;

/** Behind the headline and the text, where a star would look like a stray dot. */
const isBehindText = (left: number, top: number) => left > 16 && left < 84 && top > 9 && top < 37;

/** One star somewhere in each part of the sky, so they're scattered but never clumped. */
const stars = Array.from({ length: COLUMNS * ROWS }, (_, i) => ({
  left: Math.round(((i % COLUMNS) * 100 + 12 + roll(76)) / COLUMNS),
  top: Math.round((Math.floor(i / COLUMNS) * 100 + 12 + roll(76)) / ROWS),
  kind: i % 6 === 2 ? "sparkle" : i % 3 === 0 ? "large" : "small",
  color: i % 11 === 2 ? "gold" : i % 4 === 1 ? "blue" : "white",
  // Different lengths, so they never fall into step.
  duration: `${(30 + roll(40)) / 10}s`,
  delay: `-${roll(70) / 10}s`,
})).filter(({ left, top }) => !isBehindText(left, top));

export function Stars({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div aria-hidden="true" className="stars">
      {stars.map(({ left, top, kind, color, duration, delay }, i) => (
        <span
          key={i}
          data-kind={kind}
          data-color={color}
          className="star"
          style={{ left: `${left}%`, top: `${top}%`, animationDuration: duration, animationDelay: delay }}
        />
      ))}
      <ShootingStar isPlaying={isPlaying} />
    </div>
  );
}
