import { DashList } from "./dash-list";
import { Reveal } from "./reveal";
import { TagList } from "./tag-list";
import { TitleLink } from "./title-link";

type EntryRowProps = {
  /** Goes in the narrow first column, such as dates or a thumbnail. */
  aside?: React.ReactNode;
  title: string;
  href: string | null;
  subtitle?: string;
  text: string;
  points?: readonly string[];
  highlightNumbers?: boolean;
  tags: readonly string[];
  tagsLabel: string;
  tagsLimit?: number;
  /** Extra content under the tags. */
  children?: React.ReactNode;
};

/**
 * One line of the Experience and Projects lists. Both share it so they stay aligned.
 * Hovering a row puts a solid panel behind it, so the backdrop never shows through the text.
 */
export function EntryRow({
  aside,
  title,
  href,
  subtitle,
  text,
  points = [],
  highlightNumbers,
  tags,
  tagsLabel,
  tagsLimit,
  children,
}: EntryRowProps) {
  return (
    <li className="fade-exit">
      <Reveal>
        <div aria-hidden="true" className="rule" />
        <div className="group/row before:border-line before:bg-panel relative isolate grid gap-x-8 gap-y-3 py-6 before:absolute before:-inset-x-4 before:inset-y-1.5 before:-z-10 before:rounded-lg before:border before:opacity-0 before:transition-opacity before:duration-200 sm:grid-cols-[9rem_1fr] lg:hover:before:opacity-100">
          <div>{aside}</div>
          <div className="min-w-0">
            <h3 className="text-heading font-medium text-pretty">
              <TitleLink href={href}>{title}</TitleLink>
            </h3>
            {subtitle && <p className="text-accent text-sm">{subtitle}</p>}
            {text && <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{text}</p>}
            <DashList items={points} label="Highlights" className="mt-3" highlightNumbers={highlightNumbers} />
            <TagList tags={tags} label={tagsLabel} limit={tagsLimit} />
            {children}
          </div>
        </div>
      </Reveal>
    </li>
  );
}
