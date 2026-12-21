import { mdiArrowTopRight } from "@mdi/js";
import { Icon } from "./icon";

/** A title that opens its link in a new tab, or plain text when there is no link. */
export function TitleLink({ href, children }: { href: string | null; children: string }) {
  if (!href) return children;

  // The arrow stays attached to the last word, so it never wraps onto its own line.
  const words = children.trim().split(" ");
  const lastWord = words.pop();

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link hover:text-highlight transition-colors duration-200"
    >
      {words.join(" ")}{" "}
      <span className="whitespace-nowrap">
        {lastWord}
        <Icon
          path={mdiArrowTopRight}
          className="text-muted group-hover/link:text-highlight ml-1 inline size-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
        />
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
