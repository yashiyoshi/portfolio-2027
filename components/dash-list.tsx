type DashListProps = {
  items: readonly string[];
  label: string;
  className?: string;
  /** Makes results stand out: "30", "82%", "6 of 44". */
  highlightNumbers?: boolean;
};

const numbers = /(\d[\d,]*(?:\.\d+)?%?(?: of \d[\d,]*(?:\.\d+)?%?)?)/;

export function DashList({ items, label, className = "", highlightNumbers = false }: DashListProps) {
  if (items.length === 0) return null;

  return (
    <ul aria-label={label} className={`space-y-2 text-sm ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="bg-highlight mt-2.5 h-px w-3 shrink-0" />
          <span>
            {highlightNumbers
              ? // Splitting on a group keeps the matches, at every odd position.
                item.split(numbers).map((part, i) =>
                  i % 2 === 1 ? (
                    <strong key={i} className="text-highlight font-semibold">
                      {part}
                    </strong>
                  ) : (
                    part
                  ),
                )
              : item}
          </span>
        </li>
      ))}
    </ul>
  );
}
