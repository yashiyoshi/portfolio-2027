import type { getServices } from "@/lib/content";
import { serviceIcons } from "@/lib/icons";
import { Icon } from "./icon";
import { MainButton } from "./main-button";
import { Reveal } from "./reveal";

type ServicesProps = {
  items: Awaited<ReturnType<typeof getServices>>;
  link: string;
  linkLabel: string;
};

/**
 * Made to be scanned: a title, one line, and outlined icon keys for what's included.
 * The first service is the featured one, with big keys. The rest are smaller, side by side.
 */
export function Services({ items, link, linkLabel }: ServicesProps) {
  return (
    <>
      <ul className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        {items.map(({ slug, title, summary, included, audience }) => (
          <li key={slug} className="service fade-exit lg:first:col-span-2 lg:[&:nth-child(even):last-child]:col-span-2">
            <Reveal>
              <div aria-hidden="true" className="rule" />
              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="service-title text-heading font-medium text-pretty">{title}</h3>
                {audience && (
                  <p className="text-muted text-sm">
                    For: <span className="text-highlight font-medium">{audience}</span>
                  </p>
                )}
              </div>
              {summary && <p className="mt-1 text-sm leading-relaxed whitespace-pre-line">{summary}</p>}
              {included.length > 0 && (
                <ul aria-label="What's included" className="icon-keys mt-6">
                  {included.map(({ label, icon }, i) => (
                    <li key={label}>
                      <span aria-hidden="true" className="icon-key" style={{ "--i": i } as React.CSSProperties}>
                        <span>
                          <Icon path={serviceIcons[icon].path} className="size-1/2" />
                        </span>
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </li>
        ))}
      </ul>
      {linkLabel && (
        <Reveal>
          <MainButton href={link} className="mt-12">
            {linkLabel}
          </MainButton>
        </Reveal>
      )}
    </>
  );
}
