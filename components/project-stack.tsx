"use client";

import { mdiChevronLeft, mdiChevronRight, mdiPlus } from "@mdi/js";
import { useRef, useState } from "react";
import { CountUp } from "./count-up";
import { Icon } from "./icon";
import { ProjectPanel, VisitLink, type Project } from "./project-panel";

/** Where each card sits, counted from the one in front. Styles are .stack-card in globals.css. */
const positions = ["center", "right", "left"] as const;

/**
 * The featured projects as a fanned stack of cards, up to three. Clicking a card behind,
 * a dot or an arrow brings that one to the front; on phones a swipe does too.
 */
export function ProjectStack({ items }: { items: readonly Project[] }) {
  const [active, setActive] = useState(0);
  const panels = useRef<(HTMLDialogElement | null)[]>([]);
  const swipe = useRef<{ startX: number | null; didSwipe: boolean }>({ startX: null, didSwipe: false });
  const count = items.length;

  const go = (step: number) => setActive((current) => (current + step + count) % count);

  return (
    <div>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Featured projects"
        className="project-stack"
        onPointerDown={(event) => {
          swipe.current = { startX: event.clientX, didSwipe: false };
        }}
        onPointerUp={(event) => {
          const { startX } = swipe.current;
          if (startX === null) return;
          const distance = event.clientX - startX;
          swipe.current.startX = null;
          if (count > 1 && Math.abs(distance) > 50) {
            swipe.current.didSwipe = true;
            go(distance < 0 ? 1 : -1);
          }
        }}
        // A swipe that ends on a card behind shouldn't also count as a click on it.
        onClickCapture={(event) => {
          if (!swipe.current.didSwipe) return;
          swipe.current.didSwipe = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {items.map((project, i) => {
          const position = positions[(i - active + count) % count];
          const isFront = position === "center";
          const { slug, title, summary, category, metric, metricLabel, liveLink, repoLink } = project;
          const href = liveLink ?? repoLink;
          const hasCaseStudy = [project.problem, project.whatIDid, project.result].some((text) => text.trim());

          return (
            <div key={slug} className="stack-card" data-pos={position}>
              <article
                inert={!isFront}
                className="stack-card-body border-line bg-panel flex h-full flex-col rounded-2xl border p-6 shadow-2xl shadow-black/50 sm:p-7"
              >
                {category && (
                  <p>
                    <span className="border-highlight/70 text-highlight inline-block rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider uppercase">
                      {category}
                    </span>
                  </p>
                )}
                {metric && (
                  <p className="mt-5">
                    <CountUp text={metric} className="text-highlight block font-mono text-4xl leading-tight font-semibold tracking-tight sm:text-5xl" />
                    {metricLabel && <span className="text-muted mt-1 block text-sm">{metricLabel}</span>}
                  </p>
                )}
                <h3 className="text-heading mt-5 text-lg font-medium text-pretty">{title}</h3>
                {summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed">{summary}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => panels.current[i]?.showModal()}
                    className="bg-accent text-background hover:bg-highlight inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200"
                  >
                    <Icon path={mdiPlus} className="size-4" />
                    {hasCaseStudy ? "Case study" : "Details"}
                  </button>
                  {href && <VisitLink href={href} isLive={Boolean(liveLink)} />}
                </div>
              </article>

              {!isFront && (
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  className="focus-visible:outline-highlight absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-2"
                >
                  <span className="sr-only">Show {title}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            className="text-muted hover:text-highlight cursor-pointer rounded-md p-1 transition-colors duration-200"
          >
            <Icon path={mdiChevronLeft} className="size-5" />
            <span className="sr-only">Previous project</span>
          </button>
          <div className="flex items-center gap-2">
            {items.map(({ slug, title }, i) => (
              <button
                key={slug}
                type="button"
                aria-current={i === active}
                onClick={() => setActive(i)}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  i === active ? "bg-highlight w-6" : "bg-muted/40 hover:bg-muted w-1.5"
                }`}
              >
                <span className="sr-only">Show {title}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            className="text-muted hover:text-highlight cursor-pointer rounded-md p-1 transition-colors duration-200"
          >
            <Icon path={mdiChevronRight} className="size-5" />
            <span className="sr-only">Next project</span>
          </button>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        Project {active + 1} of {count}: {items[active]?.title}
      </p>

      {/* Outside the cards, so a card behind (which is inert) never disables its panel. */}
      {items.map((project, i) => (
        <ProjectPanel
          key={project.slug}
          project={project}
          ref={(element) => {
            panels.current[i] = element;
          }}
        />
      ))}
    </div>
  );
}
