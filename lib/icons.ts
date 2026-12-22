import {
  mdiAccountGroup,
  mdiAccountTie,
  mdiBullhorn,
  mdiCalendarCheck,
  mdiCashMultiple,
  mdiChartBar,
  mdiClipboardListOutline,
  mdiCodeTags,
  mdiCogOutline,
  mdiEmailOutline,
  mdiFacebook,
  mdiFileDocumentOutline,
  mdiGithub,
  mdiHeadset,
  mdiInstagram,
  mdiLaptop,
  mdiLightbulbOnOutline,
  mdiLinkedin,
  mdiMagnify,
  mdiMessageTextOutline,
  mdiMonitorCellphone,
  mdiPalette,
  mdiPhone,
  mdiProgressCheck,
  mdiRocketLaunchOutline,
  mdiShieldCheckOutline,
  mdiStar,
  mdiStorefrontOutline,
  mdiSync,
  mdiTable,
  mdiTimelineClockOutline,
  mdiWeb,
  mdiYoutube,
} from "@mdi/js";

/**
 * Icons that can be picked in Keystatic. To offer another one, import it from
 * @mdi/js and add a line here; the editor and the site both pick it up.
 */
/** For what's included in a service. */
export const serviceIcons = {
  calendar: { label: "Calendar / bookings", path: mdiCalendarCheck },
  chart: { label: "Chart / reports", path: mdiChartBar },
  checklist: { label: "Checklist / planning", path: mdiClipboardListOutline },
  code: { label: "Code", path: mdiCodeTags },
  cycle: { label: "Cycle / Agile", path: mdiSync },
  design: { label: "Design", path: mdiPalette },
  devices: { label: "Phone and computer", path: mdiMonitorCellphone },
  document: { label: "Document / processes", path: mdiFileDocumentOutline },
  email: { label: "Email", path: mdiEmailOutline },
  gear: { label: "Gear / systems", path: mdiCogOutline },
  idea: { label: "Idea", path: mdiLightbulbOnOutline },
  laptop: { label: "Laptop / website", path: mdiLaptop },
  launch: { label: "Launch", path: mdiRocketLaunchOutline },
  marketing: { label: "Megaphone / ads", path: mdiBullhorn },
  messages: { label: "Messages", path: mdiMessageTextOutline },
  money: { label: "Money", path: mdiCashMultiple },
  person: { label: "Person", path: mdiAccountTie },
  phone: { label: "Phone", path: mdiPhone },
  progress: { label: "Progress", path: mdiProgressCheck },
  search: { label: "Search", path: mdiMagnify },
  shield: { label: "Shield / security", path: mdiShieldCheckOutline },
  shop: { label: "Shop / catalog", path: mdiStorefrontOutline },
  star: { label: "Star (anything else)", path: mdiStar },
  support: { label: "Support", path: mdiHeadset },
  table: { label: "Table / spreadsheet", path: mdiTable },
  team: { label: "Team", path: mdiAccountGroup },
  timeline: { label: "Timeline", path: mdiTimelineClockOutline },
} as const;

export const socialPlatforms = {
  linkedin: { label: "LinkedIn", path: mdiLinkedin },
  github: { label: "GitHub", path: mdiGithub },
  instagram: { label: "Instagram", path: mdiInstagram },
  facebook: { label: "Facebook", path: mdiFacebook },
  youtube: { label: "YouTube", path: mdiYoutube },
  website: { label: "Website", path: mdiWeb },
} as const;

type IconMap = Record<string, { label: string; path: string }>;

/** Turns an icon map into the option list a Keystatic select expects. */
export function toOptions<T extends IconMap>(map: T) {
  return Object.entries(map).map(([value, { label }]) => ({
    value: value as keyof T & string,
    label,
  }));
}
