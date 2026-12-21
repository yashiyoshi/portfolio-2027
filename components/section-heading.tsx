import { Reveal } from "./reveal";
import { type SittingCat, WithCats } from "./section-cat";

type SectionHeadingProps = { id: string; children: string; cats: readonly SittingCat[] };

/** A section title with a small keycap that gets pressed as it scrolls into view. */
export function SectionHeading({ id, children, cats }: SectionHeadingProps) {
  return (
    <Reveal>
      <WithCats cats={cats}>
        <h2 id={id} className="text-heading mb-6 flex items-center gap-3.5 text-2xl font-semibold tracking-tight">
          <span aria-hidden="true" className="mini-key">
            <span>{children[0]}</span>
          </span>
          {children}
        </h2>
      </WithCats>
    </Reveal>
  );
}
