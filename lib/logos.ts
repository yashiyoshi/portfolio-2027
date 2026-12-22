import {
  siAirtable,
  siAsana,
  siClaude,
  siContentful,
  siFacebook,
  siFigma,
  siFirebase,
  siGithub,
  siGoogle,
  siGooglecalendar,
  siGooglecolab,
  siGooglesheets,
  siHubspot,
  siInstagram,
  siJira,
  siMailchimp,
  siMeta,
  siNextdotjs,
  siNotion,
  siPython,
  siPytorch,
  siReact,
  siShadcnui,
  siShopify,
  siSupabase,
  siTailwindcss,
  siTiktok,
  siTrello,
  siTypescript,
  siVercel,
  siZapier,
} from "simple-icons";

export type Logo = { label: string; path: string; color: string };

/** `color` replaces the brand color where it would be too pale on a light keycap. */
const logo = (icon: { title: string; path: string; hex: string }, color = `#${icon.hex}`): Logo => ({
  label: icon.title,
  path: icon.path,
  color,
});

/**
 * Logos that can be picked for a tool in Keystatic. To offer another one, import
 * it from simple-icons and add a line here. Brands it doesn't carry (Canva,
 * CapCut, Timely...) can be uploaded as an image in Keystatic instead.
 */
export const toolLogos = {
  airtable: logo(siAirtable, "#0b86b8"),
  asana: logo(siAsana),
  claude: logo(siClaude),
  contentful: logo(siContentful),
  facebook: logo(siFacebook),
  figma: logo(siFigma),
  firebase: logo(siFirebase),
  github: logo(siGithub),
  google: logo(siGoogle),
  googleCalendar: logo(siGooglecalendar),
  googleColab: logo(siGooglecolab, "#e07b00"),
  googleSheets: logo(siGooglesheets, "#1e8e3e"),
  hubspot: logo(siHubspot, "#f0541e"),
  instagram: logo(siInstagram),
  jira: logo(siJira),
  mailchimp: logo(siMailchimp, "#241c15"),
  meta: logo(siMeta),
  nextjs: logo(siNextdotjs),
  notion: logo(siNotion),
  python: logo(siPython),
  pytorch: logo(siPytorch),
  react: logo(siReact, "#0a7ea4"),
  shadcn: logo(siShadcnui),
  shopify: logo(siShopify, "#5e8e3e"),
  supabase: logo(siSupabase, "#249361"),
  tailwind: logo(siTailwindcss, "#0891b2"),
  tiktok: logo(siTiktok),
  trello: logo(siTrello),
  typescript: logo(siTypescript),
  vercel: logo(siVercel),
  zapier: logo(siZapier),
} as const;

const simplify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** True for "Next.js" and "NextJS", "Meta" and "Meta Ads Manager", "shadcn/ui" and "Shadcn". */
export function isSameTool(a: string, b: string) {
  const [x, y] = [simplify(a), simplify(b)];
  return x !== "" && y !== "" && (x.startsWith(y) || y.startsWith(x));
}

/** The logo for a skill or technology tag, if there is one. The longest name wins. */
export function findLogo(tag: string): Logo | undefined {
  const name = simplify(tag);
  return Object.values(toolLogos)
    .filter(({ label }) => isSameTool(label, name))
    .sort((a, b) => b.label.length - a.label.length)[0];
}
