import { findLogo } from "@/lib/logos";
import { Icon } from "./icon";
import { MoreTags } from "./more-tags";

type TagListProps = {
  tags: readonly string[];
  label: string;
  /** Tucks the rest behind a button. Off unless set. */
  limit?: number;
};

/** Yellow pills, with the tool's logo when there is one. */
export function TagList({ tags, label, limit = Infinity }: TagListProps) {
  if (tags.length === 0) return null;
  // Hiding a single tag would save no space, since the button takes its place.
  const visible = tags.length > limit + 1 ? limit : tags.length;

  return (
    <ul aria-label={label} className="text-highlight mt-4 flex flex-wrap gap-2 text-xs">
      {tags.map((tag, i) => {
        const logo = findLogo(tag);
        return (
          <li
            key={tag}
            className={`border-highlight/70 hover:bg-highlight hover:text-background flex items-center gap-1.5 rounded-full border px-3 py-1 transition duration-200 hover:-translate-y-0.5 ${
              i >= visible ? "tag-extra" : ""
            }`}
          >
            {logo && <Icon path={logo.path} className="size-3" />}
            {tag}
          </li>
        );
      })}
      {visible < tags.length && <MoreTags count={tags.length - visible} label={label.toLowerCase()} />}
    </ul>
  );
}
