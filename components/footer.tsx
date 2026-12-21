import { CurrentYear } from "./current-year";

export function Footer({ text, className = "" }: { text: string; className?: string }) {
  return (
    <footer className={`text-muted text-xs ${className}`}>
      <p>
        © <CurrentYear builtIn={new Date().getFullYear()} /> {text}
      </p>
    </footer>
  );
}
