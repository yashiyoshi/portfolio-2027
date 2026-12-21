import Image from "next/image";
import type { getProjects } from "@/lib/content";
import { CaseStudy } from "./case-study";
import { EntryRow } from "./entry-row";

export function Projects({ items }: { items: Awaited<ReturnType<typeof getProjects>> }) {
  return (
    <ul>
      {items.map(({ slug, title, summary, category, cover, coverAlt, liveLink, repoLink, technologies, problem, whatIDid, result }) => (
        <EntryRow
          key={slug}
          aside={
            cover ? (
              <div className="border-line relative aspect-3/2 w-36 overflow-hidden rounded-md border">
                <Image src={cover} alt={coverAlt} fill sizes="144px" className="object-cover transition-transform duration-700 ease-out group-hover/row:scale-110" />
              </div>
            ) : (
              category && <p className="text-muted font-mono text-xs leading-6 tracking-tight">{category}</p>
            )
          }
          title={title}
          href={liveLink ?? repoLink}
          text={summary}
          tags={technologies}
          tagsLabel="Technologies"
        >
          <CaseStudy project={title} problem={problem} whatIDid={whatIDid} result={result} />
        </EntryRow>
      ))}
    </ul>
  );
}
