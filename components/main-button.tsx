import { mdiArrowDown, mdiArrowTopRight } from "@mdi/js";
import { Icon } from "./icon";

type MainButtonProps = { href: string; children: string; isSecondary?: boolean; className?: string };

/** Looks and moves like a keycap (.key-button in landing.css). */
export function MainButton({ href, children, isSecondary = false, className = "" }: MainButtonProps) {
  const isOnPage = href.startsWith("#");

  return (
    <a href={href} data-secondary={isSecondary || undefined} className={`key-button group ${className}`}>
      {children}
      <Icon
        path={isOnPage ? mdiArrowDown : mdiArrowTopRight}
        className="size-4 transition-transform duration-300 group-hover:translate-y-0.5"
      />
    </a>
  );
}
