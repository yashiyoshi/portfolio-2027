import { mdiArrowTopRight } from "@mdi/js";
import Image from "next/image";
import { findLogo } from "@/lib/logos";
import { Icon } from "./icon";
import type { Project } from "./project-panel";
import { Reveal } from "./reveal";

/**
 * Side projects: things built for fun or for school. Cover image, title, one line and a
 * link, with no numbers, so the numbers in Case studies stay about results.
 */
export function Projects({ items }: { items: readonly Project[] }) {
  return (
    <Reveal>
      <div className="@container">
        <ul className="grid grid-cols-2 gap-3 @lg:grid-cols-3">
          {items.map((project) => (
            <li key={project.slug} className="fade-exit">
              <SideProject project={project} />
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

function SideProject({ project }: { project: Project }) {
  const { title, cover, coverAlt, category, liveLink, repoLink, technologies } = project;
  const href = liveLink ?? repoLink;
  // The stack as logos. Tools without a logo are left off the card.
  const logos = technologies.map(findLogo).filter((logo) => logo !== undefined);
  const stack = logos.filter((logo, i) => logos.findIndex(({ label }) => label === logo.label) === i);

  const body = (
    <>
      <span className="border-line bg-background relative block aspect-3/2 w-full overflow-hidden rounded-md border">
        {cover && (
          <Image
            src={cover}
            alt={coverAlt}
            fill
            sizes="(min-width: 1024px) 15vw, (min-width: 768px) 22vw, 45vw"
            className="object-cover transition-transform duration-700 ease-out group-hover/side:scale-105"
          />
        )}
        {liveLink && (
          <span className="bg-background/85 text-heading absolute top-2 right-2 flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px] tracking-wide uppercase backdrop-blur-sm">
            <span aria-hidden="true" className="bg-available size-1.5 rounded-full" />
            Live
          </span>
        )}
      </span>
      <span className="mt-3 block">
        <span className="text-heading group-hover/side:text-highlight line-clamp-2 text-sm font-medium text-pretty transition-colors duration-200">
          {title}
          {href && (
            <Icon
              path={mdiArrowTopRight}
              className="text-muted group-hover/side:text-highlight ml-1 inline size-3.5 transition-transform duration-200 group-hover/side:translate-x-0.5 group-hover/side:-translate-y-0.5"
            />
          )}
        </span>
        {category && <span className="text-muted mt-1 block font-mono text-xs">{category}</span>}
        {stack.length > 0 && (
          <span className="mt-3 flex flex-wrap items-center gap-2.5">
            <span className="sr-only">Built with {stack.map(({ label }) => label).join(", ")}</span>
            {stack.map(({ label, path }) => (
              <span key={label} title={label} className="text-body">
                <Icon path={path} className="size-4" />
              </span>
            ))}
          </span>
        )}
      </span>
    </>
  );

  // Only a card with a link reacts to hover.
  const card = "border-line bg-panel/60 block h-full rounded-lg border p-3 transition duration-200";

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group/side ${card} hover:border-accent/50 focus-visible:outline-highlight hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2`}
    >
      {body}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <div className={card}>{body}</div>
  );
}
