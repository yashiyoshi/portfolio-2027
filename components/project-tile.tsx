"use client";

import { mdiPlus } from "@mdi/js";
import Image from "next/image";
import { useRef } from "react";
import { CountUp } from "./count-up";
import { Icon } from "./icon";
import { ProjectPanel, type Project } from "./project-panel";

/**
 * One tile in the Projects grid: the headline number first, or the cover image, or the
 * category, in that order. Clicking it opens the project's details panel.
 */
export function ProjectTile({ project }: { project: Project }) {
  const panel = useRef<HTMLDialogElement>(null);
  const { title, metric, metricLabel, category, cover, coverAlt } = project;

  return (
    <li className="fade-exit">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}
        className="group/tile border-line bg-panel/60 hover:border-accent/50 focus-visible:outline-highlight flex h-full w-full cursor-pointer flex-col justify-between gap-5 rounded-lg border p-4 text-left transition duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span className="block w-full">
          {metric ? (
            <>
              <CountUp text={metric} className="text-highlight block font-mono text-2xl leading-tight font-semibold tracking-tight sm:text-3xl" />
              {metricLabel && <span className="text-muted mt-1 block text-xs leading-snug">{metricLabel}</span>}
            </>
          ) : cover ? (
            // Wider than the 3:2 cover, so this tile stays about as tall as the number tiles.
            <span className="border-line relative block aspect-5/2 w-full overflow-hidden rounded-md border">
              <Image
                src={cover}
                alt={coverAlt}
                fill
                sizes="(min-width: 768px) 22vw, 45vw"
                className="object-cover transition-transform duration-700 ease-out group-hover/tile:scale-105"
              />
            </span>
          ) : (
            category && <span className="text-muted block font-mono text-xs leading-6 tracking-tight">{category}</span>
          )}
        </span>

        <span className="block">
          <span className="text-heading line-clamp-3 text-sm font-medium text-pretty">{title}</span>
          <span className="text-accent group-hover/tile:text-highlight mt-2 flex items-center gap-1 font-mono text-xs transition-colors duration-200">
            <Icon path={mdiPlus} className="size-3.5 transition-transform duration-200 group-hover/tile:rotate-90" />
            Details
          </span>
        </span>
      </button>

      <ProjectPanel project={project} ref={panel} />
    </li>
  );
}
