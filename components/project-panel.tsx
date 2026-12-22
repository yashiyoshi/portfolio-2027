"use client";

import { mdiArrowTopRight, mdiClose } from "@mdi/js";
import Image from "next/image";
import type { getProjects } from "@/lib/content";
import { Icon } from "./icon";
import { TagList } from "./tag-list";

export type Project = Awaited<ReturnType<typeof getProjects>>[number];

/**
 * A project's full details in a modal dialog that slides in from the right
 * (.project-panel in globals.css). Open it with ref.current.showModal().
 */
export function ProjectPanel({ project, ref }: { project: Project; ref: React.Ref<HTMLDialogElement> }) {
  const { slug, title, summary, metric, metricLabel, cover, coverAlt, liveLink, repoLink, technologies } = project;
  const href = liveLink ?? repoLink;
  const headingId = `project-${slug}`;

  const parts = [
    { label: "Problem", text: project.problem },
    { label: "What I did", text: project.whatIDid },
    { label: "Result", text: project.result },
  ].filter(({ text }) => text.trim());

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      className="project-panel bg-panel text-body border-line border-l"
      // A click on the backdrop lands on the dialog itself; clicks inside land on its content.
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
    >
      <div className="flex min-h-full flex-col gap-6 p-6 sm:p-8">
        {/* A form with method="dialog" closes the panel without any script. */}
        <form method="dialog" className="flex justify-end">
          <button className="text-muted hover:text-highlight -m-2 cursor-pointer rounded-md p-2 transition-colors duration-200">
            <Icon path={mdiClose} className="size-5" />
            <span className="sr-only">Close</span>
          </button>
        </form>

        {cover && (
          <div className="border-line relative aspect-3/2 w-full overflow-hidden rounded-md border">
            <Image src={cover} alt={coverAlt} fill sizes="448px" className="object-cover" />
          </div>
        )}

        <div>
          {metric && (
            <p className="mb-4">
              <span className="text-highlight block font-mono text-4xl font-semibold tracking-tight">{metric}</span>
              {metricLabel && <span className="text-muted mt-1 block text-sm">{metricLabel}</span>}
            </p>
          )}
          <h2 id={headingId} className="text-heading text-lg font-medium text-pretty">
            {title}
          </h2>
          {summary && <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{summary}</p>}
        </div>

        {parts.length > 0 && (
          <dl className="space-y-4 text-sm">
            {parts.map(({ label, text }) => (
              <div key={label}>
                <dt className="text-heading font-medium">{label}</dt>
                <dd className="mt-1 leading-relaxed whitespace-pre-line">{text}</dd>
              </div>
            ))}
          </dl>
        )}

        <TagList tags={technologies} label="Technologies" />

        {href && <VisitLink href={href} isLive={Boolean(liveLink)} className="mt-auto self-start" />}
      </div>
    </dialog>
  );
}

/** The outlined gold "Visit the site" or "View the code" button. */
export function VisitLink({ href, isLive, className = "" }: { href: string; isLive: boolean; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`border-highlight/70 text-highlight hover:bg-highlight hover:text-background inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 ${className}`}
    >
      {isLive ? "Visit the site" : "View the code"}
      <Icon path={mdiArrowTopRight} className="size-4" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
