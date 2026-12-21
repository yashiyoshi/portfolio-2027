const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Shows a YYYY-MM-DD date as "Jan 2025". */
export function MonthYear({ date }: { date: string }) {
  const [year, month] = date.split("-");
  return (
    <time dateTime={`${year}-${month}`} className="whitespace-nowrap">
      {months[Number(month) - 1]} {year}
    </time>
  );
}
