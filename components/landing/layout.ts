export type Tool = {
  name: string;
  logo?: { path: string; color: string };
  image?: string;
  /** Where it shows up on the site, for the keyboard's little screen. */
  usedIn: string;
};

export type KeySpec = {
  /** Matches KeyboardEvent.code, so real key presses find their keycap. */
  code: string;
  legend: string;
  /** In key units. A letter key is 1. */
  width: number;
  tool?: Tool;
};

const letters = (row: string) => [...row].map((legend) => `Key${legend}|${legend}|1`);

/** A 60% layout. Every row adds up to 15 units. Each key is "code|legend|width". */
const rows = [
  [
    "Backquote|esc|1",
    ...[..."1234567890"].map((n) => `Digit${n}|${n}|1`),
    "Minus|-|1",
    "Equal|=|1",
    "Backspace|backspace|2",
  ],
  ["Tab|tab|1.5", ...letters("QWERTYUIOP"), "BracketLeft|[|1", "BracketRight|]|1", "Backslash|\\|1.5"],
  ["CapsLock|caps|1.75", ...letters("ASDFGHJKL"), "Semicolon|;|1", "Quote|'|1", "Enter|enter|2.25"],
  ["ShiftLeft|shift|2.25", ...letters("ZXCVBNM"), "Comma|,|1", "Period|.|1", "Slash|/|1", "ShiftRight|shift|2.75"],
  [
    "ControlLeft|ctrl|1.25",
    "MetaLeft|cmd|1.25",
    "AltLeft|alt|1.25",
    "Space||6.25",
    "AltRight|alt|1.25",
    "MetaRight|cmd|1.25",
    "ContextMenu|fn|1.25",
    "ControlRight|ctrl|1.25",
  ],
];

/** Where tools go, in the order they get filled. Letters always stay letters. */
const logoSlots = [
  ...[..."1234567890"].map((n) => `Digit${n}`),
  ..."Minus Equal BracketLeft BracketRight Backslash Semicolon Quote Comma Period Slash".split(" "),
  ..."AltRight MetaRight ContextMenu".split(" "),
];
const nameSlots = "Enter ShiftRight Backspace Tab CapsLock ShiftLeft".split(" ");

export const hasLogo = (tool: Tool) => Boolean(tool.logo || tool.image);

/** Puts each tool on a key. The phone version uses the same codes, so both react to the same presses. */
export function buildKeyboard(tools: Tool[]) {
  const assigned = new Map<string, Tool>();
  tools
    .filter(hasLogo)
    .slice(0, logoSlots.length)
    .forEach((tool, i) => assigned.set(logoSlots[i], tool));
  tools
    .filter((tool) => !hasLogo(tool))
    .slice(0, nameSlots.length)
    .forEach((tool, i) => assigned.set(nameSlots[i], tool));

  const layout: KeySpec[][] = rows.map((row) =>
    row.map((key) => {
      const [code, legend, width] = key.split("|");
      return { code, legend, width: Number(width), tool: assigned.get(code) };
    }),
  );
  return { layout, assigned };
}

/** The key that types a character, for the ones the greeting is likely to need. */
export function codeFor(character: string) {
  if (/^[a-z]$/i.test(character)) return `Key${character.toUpperCase()}`;
  if (/^\d$/.test(character)) return `Digit${character}`;
  return { ",": "Comma", ".": "Period", "'": "Quote", "’": "Quote", "-": "Minus", "!": "Digit1", " ": "Space" }[character];
}
