import { mdiChevronDown } from "@mdi/js";
import { Icon } from "./icon";
import type { Project } from "./project-panel";
import { ProjectStack } from "./project-stack";
import { ProjectTile } from "./project-tile";
import { Reveal } from "./reveal";

/**
 * Up to three featured case studies in a fanned card stack, then the rest as a grid of
 * number tiles behind "Show more". With nothing ticked as featured, the first three are.
 */
export function CaseStudies({ items }: { items: readonly Project[] }) {
  const ticked = items.filter((project) => project.featured);
  const featured = (ticked.length > 0 ? ticked : items).slice(0, 3);
  const rest = items.filter((project) => !featured.includes(project));

  return (
    <Reveal>
      <ProjectStack items={featured} />

      {rest.length > 0 && (
        <details className="group/more mt-10">
          <summary className="text-accent hover:text-highlight mx-auto flex w-fit cursor-pointer list-none items-center gap-1.5 font-mono text-sm transition-colors duration-200 [&::-webkit-details-marker]:hidden">
            <span className="group-open/more:hidden">
              Show {rest.length} more {rest.length === 1 ? "case study" : "case studies"}
            </span>
            <span className="hidden group-open/more:inline">Show fewer</span>
            <Icon path={mdiChevronDown} className="size-4 transition-transform duration-300 group-open/more:rotate-180" />
          </summary>
          <ul className="mt-6 grid grid-cols-2 gap-3">
            {rest.map((project) => (
              <ProjectTile key={project.slug} project={project} />
            ))}
          </ul>
        </details>
      )}
    </Reveal>
  );
}
