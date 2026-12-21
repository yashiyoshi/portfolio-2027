"use client";

import { useState } from "react";

/** Shows the rest of a long tag list (.tag-extra in landing.css). They stay visible if JavaScript is off. */
export function MoreTags({ count, label }: { count: number; label: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li className="tag-more" data-open={isOpen || undefined}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? `Show fewer ${label}` : `Show ${count} more ${label}`}
        onClick={() => setIsOpen(!isOpen)}
        className="text-accent hover:text-highlight cursor-pointer px-1.5 py-1 font-medium transition-colors duration-200"
      >
        {isOpen ? "Show less" : `+${count} more`}
      </button>
    </li>
  );
}
