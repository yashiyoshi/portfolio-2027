import { interestIcons } from "@/lib/icons";
import { Icon } from "./icon";
import { type SittingCat, WithCats } from "./section-cat";

type Interest = { label: string; icon: keyof typeof interestIcons };

function Row({ items, isCopy = false }: { items: readonly Interest[]; isCopy?: boolean }) {
  return (
    <ul
      aria-hidden={isCopy || undefined}
      className={`motion-safe:animate-marquee flex text-sm group-hover:[animation-play-state:paused] motion-safe:min-w-full motion-safe:shrink-0 motion-safe:justify-around motion-reduce:flex-wrap motion-reduce:gap-y-3 ${
        isCopy ? "motion-reduce:hidden" : ""
      }`}
    >
      {items.map(({ label, icon }) => (
        <li key={label} className="flex shrink-0 items-center gap-2 motion-safe:mx-5 motion-reduce:mr-6">
          <Icon path={interestIcons[icon].path} className="text-accent size-5" />
          {label}
        </li>
      ))}
    </ul>
  );
}

export function Interests({ items, cats }: { items: readonly Interest[]; cats: readonly SittingCat[] }) {
  if (items.length === 0) return null;

  return (
    <div className="mt-10">
      <WithCats cats={cats}>
        <h3 className="text-muted text-sm">Interests</h3>
      </WithCats>
      <div
        className="group motion-safe:fade-edges mt-3 flex overflow-hidden"
        style={{ "--marquee-duration": `${items.length * 5}s` } as React.CSSProperties}
      >
        {/* The second copy follows the first, so the loop has no gap. */}
        <Row items={items} />
        <Row items={items} isCopy />
      </div>
    </div>
  );
}
