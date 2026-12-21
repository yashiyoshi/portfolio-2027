import { socialPlatforms } from "@/lib/icons";
import { Icon } from "./icon";

type Social = { platform: keyof typeof socialPlatforms; url: string };

export function SocialLinks({ socials }: { socials: readonly Social[] }) {
  if (socials.length === 0) return null;

  return (
    <ul aria-label="Social links" className="text-muted flex flex-wrap gap-5">
      {socials.map(({ platform, url }) => (
        <li key={url}>
          <a
            href={url}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={`${socialPlatforms[platform].label} (opens in a new tab)`}
            className="hover:text-highlight block transition duration-300 hover:-translate-y-1"
          >
            <Icon path={socialPlatforms[platform].path} />
          </a>
        </li>
      ))}
    </ul>
  );
}
