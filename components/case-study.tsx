import { mdiChevronDown } from "@mdi/js";
import { Icon } from "./icon";

type CaseStudyProps = { project: string; problem: string; whatIDid: string; result: string };

/** Expandable details under a project. Shows only the parts that are filled in. */
export function CaseStudy({ project, problem, whatIDid, result }: CaseStudyProps) {
  const parts = [
    { label: "Problem", text: problem },
    { label: "What I did", text: whatIDid },
    { label: "Result", text: result },
  ].filter(({ text }) => text.trim());

  if (parts.length === 0) return null;

  return (
    <details className="group/case mt-4 text-sm">
      <summary className="text-accent hover:text-highlight inline-flex cursor-pointer list-none items-center gap-1 font-medium transition-colors duration-200 [&::-webkit-details-marker]:hidden">
        Case study
        <span className="sr-only">: {project}</span>
        <Icon path={mdiChevronDown} className="size-4 transition-transform duration-300 group-open/case:rotate-180" />
      </summary>
      <dl className="mt-3 space-y-3">
        {parts.map(({ label, text }) => (
          <div key={label}>
            <dt className="text-heading font-medium">{label}</dt>
            <dd className="mt-1 leading-relaxed whitespace-pre-line">{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
