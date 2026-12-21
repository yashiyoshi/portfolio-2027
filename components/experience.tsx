import { mdiChevronDown } from "@mdi/js";
import type { getExperience } from "@/lib/content";
import { DashList } from "./dash-list";
import { EntryRow } from "./entry-row";
import { Icon } from "./icon";
import { MonthYear } from "./month-year";
import { Reveal } from "./reveal";
import { TagList } from "./tag-list";
import { TitleLink } from "./title-link";

type Role = Awaited<ReturnType<typeof getExperience>>[number];

const dates = "font-mono text-xs leading-6 tracking-tight";

/** Current roles are open and marked. Past ones are a line each, and open on a click. */
export function Experience({ items }: { items: readonly Role[] }) {
  const current = items.filter(({ endDate }) => !endDate);
  const past = items.filter(({ endDate }) => endDate);

  return (
    <>
      {current.length > 0 && (
        <>
          <Reveal>
            <div aria-hidden="true" className="rule" />
            <p id="current-roles" className="text-available flex items-center gap-2.5 py-3.5 text-sm font-medium">
              <span aria-hidden="true" className="bg-available relative size-2 rounded-full">
                <span className="motion-safe:animate-pulse-ring bg-available absolute inset-0 rounded-full motion-reduce:hidden" />
              </span>
              Working on now
            </p>
          </Reveal>
          <ol aria-labelledby="current-roles">
            {current.map(({ slug, title, company, link, startDate, description, highlights, skills }) => (
              <EntryRow
                key={slug}
                aside={
                  <p className={`text-muted ${dates}`}>
                    <MonthYear date={startDate} /> – <span className="text-available">present</span>
                  </p>
                }
                title={title}
                href={link}
                subtitle={company}
                text={description}
                points={highlights}
                highlightNumbers
                tags={skills}
                tagsLabel="Skills"
                tagsLimit={5}
              />
            ))}
          </ol>
        </>
      )}

      {past.length > 0 && (
        <>
          <Reveal>
            <div aria-hidden="true" className="rule" />
            <p id="past-roles" className="text-muted pt-6 pb-2 text-sm font-medium">
              Past roles
            </p>
          </Reveal>
          <ol aria-labelledby="past-roles">
            {past.map((role) => (
              <PastRole key={role.slug} {...role} />
            ))}
          </ol>
        </>
      )}
    </>
  );
}

function PastRole({ title, company, link, startDate, endDate, description, highlights, skills }: Role) {
  return (
    <li className="border-line fade-exit border-b last:border-b-0">
      <Reveal>
        <details className="group/past text-sm">
          <summary className="text-muted hover:text-heading group-open/past:text-heading grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-8 py-3 transition-colors duration-200 sm:grid-cols-[9rem_1fr_auto] [&::-webkit-details-marker]:hidden">
            <span className={`${dates} col-start-1 row-start-2 sm:row-start-1`}>
              <MonthYear date={startDate} /> – {endDate && <MonthYear date={endDate} />}
            </span>
            <span className="col-start-1 row-start-1 min-w-0 sm:col-start-2">
              <span className="font-medium">{title}</span>
              {company && <span className="opacity-80">, {company}</span>}
            </span>
            <Icon
              path={mdiChevronDown}
              className="col-start-2 row-span-2 row-start-1 size-5 transition-transform duration-300 group-open/past:rotate-180 sm:col-start-3 sm:row-span-1"
            />
          </summary>
          <div className="pb-5 sm:pl-[11rem]">
            {description && <p className="leading-relaxed whitespace-pre-line">{description}</p>}
            <DashList items={highlights} label="Highlights" className="mt-3" highlightNumbers />
            <TagList tags={skills} label="Skills" limit={5} />
            {link && (
              <p className="text-accent mt-4 font-medium">
                <TitleLink href={link}>{`Visit ${company || title}`}</TitleLink>
              </p>
            )}
          </div>
        </details>
      </Reveal>
    </li>
  );
}
