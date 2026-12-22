import { CatBubble } from "./cat-bubble";
import type { CatLook } from "./landing/cat-sprites";
import { CatStrip } from "./landing/cat-strip";

export type SittingCat = { name: string; look: CatLook; line: string };

type WithCatsProps = {
  /** The section's heading. */
  children: React.ReactNode;
  cats: readonly SittingCat[];
};

/** A heading with one or more cats chilling across from it, saying something. Styles are in landing.css. */
export function WithCats({ children, cats }: WithCatsProps) {
  if (cats.length === 0) return children;
  const talking = cats.filter(({ line }) => line);

  return (
    <div className="with-cat">
      <div className="with-cat-row">
        <div className="with-cat-heading">{children}</div>
        {talking.length > 0 && (
          <CatBubble>
            {talking.map(({ name, line }) => (
              <p key={name}>
                <span className="text-highlight font-mono font-semibold">
                  {name}:
                </span>{" "}
                {line}
              </p>
            ))}
          </CatBubble>
        )}
        <div aria-hidden="true" className="with-cat-cats">
          {cats.map(({ name, look }) => (
            <div key={name} className="cat-chilling">
              <CatStrip look={look} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Everyone together: every other cat strikes its pose, the rest sit. Hovering one shows its name. */
export function CatLineup({
  cats,
}: {
  cats: readonly Pick<SittingCat, "name" | "look">[];
}) {
  return (
    <ul
      aria-label="The cats"
      className="cat-lineup"
      style={{ "--cats": cats.length } as React.CSSProperties}
    >
      {cats.map(({ name, look }, i) => (
        <li key={i}>
          <span className="cat-name">{name}</span>
          <div
            aria-hidden="true"
            className="cat-chilling"
            data-posing={i % 2 === 0 || undefined}
          >
            <CatStrip look={look} />
          </div>
        </li>
      ))}
    </ul>
  );
}
