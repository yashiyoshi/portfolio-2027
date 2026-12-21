/**
 * Pixel cats, drawn as text. Each letter is a part of the cat, and each coat says
 * what color that part is, so one drawing works for several cats.
 *
 *   h head   b body    d shade   l light fur (cheeks, chest)
 *   e ear    i inner ear   m muzzle   M face around the eyes
 *   y eye    k pupil   n nose    p paw    T tail   t tail tip
 *   s stripe on the body   S stripe on the head
 *   q dress   Q tutu   x tutu shade   c collar   B bell   z ballet slipper
 *   u ruff   r nose bridge   o open mouth   g tongue   w tooth   W glint in the eye
 *
 * All cats face right. The outline is added when drawing.
 */

/** Only the parts a drawing uses need a color. */
type Coat = { outline: string; [part: string]: string };
type Drawing = readonly string[];
/** `pose` is what a cat does when it has the whole floor: a nap, or ballet. */
type Shape = { run: readonly Drawing[]; sit: readonly Drawing[]; pose: readonly Drawing[] };

const shorthairTop = [
  "...............e......e",
  "tt.............ee....ee",
  "tTT............eihhhhie",
  ".TT...........hhhhMMhhhh",
  "..TT..........hhhMMMMhhh",
  "..TT..........hyyMMMyyhh",
  "...TT.........hykMMMkyhh",
  "...TTbbbbbbbb.hhMMnnMMhh",
  "....bbbbbbbbbbhhmmmmmmhh",
  "....bbbbbbbbbbbhhmmmmhh",
  "....bbbbbbbbbbbbbllll",
  "....bbbbbbbbbbbbblll",
  "....ddddddddddddddd",
];
const shorthairLegs = [
  ["...bbb.........bbb", "..bbb...........bbb", ".pp..............ppp"],
  ["....bbb.......bbb", "....bb.........bb", "....ppp........ppp"],
  [".....bbb....bbb", "......bbb..bbb", ".......ppppp"],
  ["....bbbb.....bbb", "...bb..bb...bb.bb", "...pp..pp...pp.pp"],
];
const shorthairSit = [
  ".......e......e",
  ".......ee....ee",
  ".......eihhhhie",
  "......hhhhMMhhhh",
  "......hhhMMMMhhh",
  "......hyyMMMyyhh",
  "......hykMMMkyhh",
  "......hhMMnnMMhh",
  "......hhmmmmmmhh",
  ".......hhmmmmhh",
  ".......bbllllbb",
  "......bbbllllbb",
  ".....bbbbllllbbb",
  ".....bbbbbllbbbb",
  ".....bbbdbllbdbb",
  ".....bbbdbbbbdbb",
];
const shorthairTails = [
  ["....bbppp.pppb", "tTTTTT"],
  ["tT..bbppp.pppb", ".TTTTT"],
];

const persianTop = [
  "................e......e",
  "..TTT..........eie.hh.eie",
  ".TTTTT.........ehhhSShhhe",
  "TTTTTTT.......hhhShSShShhh",
  "TTTsTTT......lhhhhShhShhhhl",
  ".TTTsTTT.....hhyyhMMhyyhhh",
  "..TTTsTTbbb..hhykhnnhkyhhhl",
  "...TTTbbbsbbblhMMmnnmMMhhl",
  "...TTbbsbbsbbbhllmmmmllhhh",
  "...bbbbsbbsbbsblllmmlllhl",
  "..bbbbbsbbsbbsbbllllllll",
  "...bbbbsbbsbbsbblllllll",
  "..bbbbbbbbbbbbbbbllllll",
  "...bdbbdbbdbbdbbdblldl",
];
const persianLegs = [
  ["..bbbd.........dbbb", ".pppp...........pppp"],
  ["...bbbb.......bbbb", "...pppp.......pppp"],
  [".....bbbb...bbbb", ".....pppp..pppp"],
  ["...bbb.bb...bb.bbb", "...ppp.pp...pp.ppp"],
];
const persianSit = [
  ".......e......e",
  "......eie.hh.eie",
  "......ehhhSShhhe",
  ".....hhhShSShShhh",
  "....lhhhhShhShhhhl",
  "....hhyyhMMhyyhhh",
  "....hhykhnnhkyhhhl",
  "....lhMMmnnmMMhhl",
  "....hhllmmmmllhhh",
  ".....hlllmmlllhh",
  "....bbllllllllbb",
  "...bbsbllllllbsbb",
  "..bbbsbllllllbsbbb",
  "...bbsbbllllbbsbb",
  "..bbbbbbllllbbbbbb",
];
const persianTails = [
  ["TT.bbdbppppppbdbb", "TTTTTTTT"],
  [".T.bbdbppppppbdbb", "TTTTTTTT"],
];

/* Ben, from his photo: big ears, a rusty nose, a huge ruff, and always in the middle of a meow. */
const benTop = [
  "............e.........e",
  "..TTT.......ei.......ie",
  ".TTsTT......eiihSrShiie",
  ".TsTTTT....hhhSSrSrSShhh",
  ".TTTsTT....hSShhSrShhSSh",
  "..TsTTTT...hyyyhhrhhyyyh",
  "..TTTTbbb..hykWhrrrhkWyh",
  "...TTbsbbsbhykkhrnrhkkyh",
  "...bbsbbsbbuuhlllnlllhuu",
  "...bsbbsbbsuullllolllluu",
  "...bbbsbbsbuullowwwollu",
  "...dbsbbsbbduulloggollu",
  "....dbsbdsbduuuullluuu",
  ".....ddbddbdduuuuuuu",
];
const benLegs = [
  ["...bsb.........bsb", "..ppp...........ppp"],
  ["....bsb.......bsb", "....ppp.......ppp"],
  [".....bsb....bsb", "......ppp..ppp"],
  ["....bs.sb....bs.sb", "....pp.pp....pp.pp"],
];
const benSit = [
  "......e.........e",
  "......ei.......ie",
  "......eiihSrShiie",
  ".....hhhSSrSrSShhh",
  ".....hSShhSrShhSSh",
  ".....hyyyhhrhhyyyh",
  ".....hykWhrrrhkWyh",
  ".....hykkhrnrhkkyh",
  "....uuhlllnlllhuu",
  "....uullllolllluu",
  "....uulllowowllluu",
  ".....uullogglluuu",
  "....buuuullluuuub",
  "....bsuuuuluuuusb",
  "...bbbsuuuuuusbbb",
];
const benTails = [
  [".TTbbdbppppppbdbb", "TsTTsTT"],
  ["T..bbdbppppppbdbb", "TTsTTsT"],
];

/* Meg, from her photo: all black, in a pink dress with a tutu, and a bell on her collar. */
const megTop = [
  "TTTT...........e......e",
  "TTTTT..........ee....ee",
  "..TTT..........eihhhhie",
  "...TT.........hhhhhhhhhh",
  "...TT........hhhhhhhhhhhh",
  "...TT........hhyyhhhhyyhh",
  "..QTTQ.......hhykhhhhkyhh",
  ".QQQQQQqqq...hhhhhnnhhhhh",
  "QQxQQxQqqqqq..hhmmmmmmhh",
  "QxQQxQQqqqqqq..hhmmmmhh",
  "QQQxQQxqqqqqq.cccccccc",
  ".QxQQxQqqqbbqqqcBBc",
  ".Q.QQ.Qqqbbbbqq",
];
const megSit = [
  "......e......e",
  "......ee....ee",
  "......eihhhhie",
  ".....hhhhhhhhhh",
  "....hhhhhhhhhhhh",
  "....hhyyhhhhyyhh",
  "....hhykhhhhkyhh",
  "....hhhhhnnhhhhh",
  ".....hhmmmmmmhh",
  "......cccccccc",
  "......qqqBBqqq",
  ".....bqqqqqqqqb",
  "....QQxQQxxQQxQQ",
  "..QQxQQxQQQQxQQxQQ",
  ".QQxQQxQQxxQQxQQxQQ",
];
const megTails = [
  ["TT..zzz......zzz", "TTTT"],
  ["....zzz......zzz", "TTTTT"],
];
/** Paws up, then out to the sides with one leg in the air. */
const megArmsUp = [
  "......e......e",
  "..p...ee....ee...p",
  "..bb..eihhhhie..bb",
  "...b.hhhhhhhhhh.b",
  "...bhhhhhhhhhhhhb",
  "...bhhyyhhhhyyhhb",
  "...bhhykhhhhkyhhb",
  "...bhhhhhnnhhhhhb",
  "....bhhmmmmmmhhb",
  ".....bccccccccb",
  ".......qqBBqq",
  ".......qqqqqq",
  "...QQxQQxxxxQQxQQ",
  ".QQxQQxQQxxQQxQQxQQ",
  "........bb.bb",
  "........bb.bb",
  "........zz.zz",
];
const megArmsOut = [
  "......e......e",
  "......ee....ee",
  "......eihhhhie",
  ".....hhhhhhhhhh",
  "....hhhhhhhhhhhh",
  "....hhyyhhhhyyhh",
  "....hhykhhhhkyhh",
  "....hhhhhnnhhhhh",
  ".....hhmmmmmmhh",
  ".pbb..cccccccc..bbp",
  "...bbbbqqBBqqbbbb",
  ".......qqqqqq",
  ".QQxQQxQQxxQQxQQxQQ",
  "...QQxQQxxxxQQxQQ",
  "........bb..bbb",
  "........bb.bb.zz",
  "........zz",
];

/** Drops rows and columns, which turns a grown cat into a kitten without changing the pixel size. */
const shrink = (drawing: Drawing, rows: number[], columns: number[]): Drawing =>
  drawing.filter((_, y) => !rows.includes(y)).map((row) => [...row].filter((_, x) => !columns.includes(x)).join(""));

/** Closes the eyes: fur on top, a dark line at the bottom. */
const blink = (drawing: Drawing): Drawing => {
  const lastEyeRow = drawing.findLastIndex((row) => row.includes("y"));
  return drawing.map((row, y) => row.replace(/[ykW]/g, y === lastEyeRow ? "d" : "h"));
};

/** Every other running frame sits one pixel higher, which gives the gallop its bounce. */
const run = (top: Drawing, legs: readonly Drawing[]) =>
  legs.map((pose, i) => (i % 2 === 0 ? [...top, ...pose] : ["", ...top.slice(0, -1), ...pose]));

const sit = (body: Drawing, tails: readonly Drawing[]) => {
  const [a, b] = tails.map((tail) => [...body, ...tail]);
  return [a, b, blink(a)];
};

/** Curled up low, and then the same with its eyes closed. */
const nap = (sitting: Drawing, rows: number[]) => {
  const low = shrink(sitting, rows, []);
  return [low, blink(low)];
};

const shorthair: Shape = {
  run: run(shorthairTop, shorthairLegs),
  sit: sit(shorthairSit, shorthairTails),
  pose: nap([...shorthairSit, ...shorthairTails[0]], [10, 11, 12, 13]),
};
const persian: Shape = {
  run: run(persianTop, persianLegs),
  sit: sit(persianSit, persianTails),
  pose: nap([...persianSit, ...persianTails[0]], [11, 12, 13]),
};
const kitten: Shape = {
  run: persian.run.map((drawing) => shrink(drawing, [11, 12], [3, 5, 6, 8, 11])),
  sit: persian.sit.map((drawing) => shrink(drawing, [11, 13, 14], [])),
  pose: nap([...persianSit, ...persianTails[0]], [11, 12, 13, 14]),
};

const ben: Shape = {
  // He is still a kitten, so he gets a shorter body than the others.
  run: run(benTop, benLegs).map((drawing) => shrink(drawing, [], [8, 9, 10])),
  sit: sit(benSit, benTails).map((drawing) => shrink(drawing, [13], [])),
  pose: nap([...benSit, ...benTails[0]], [12, 13]),
};
const meg: Shape = {
  run: run(megTop, shorthairLegs),
  sit: sit(megSit, megTails),
  pose: [megArmsUp, megArmsOut],
};

const black: Coat = {
  outline: "#6a7ba3",
  h: "#17171f", b: "#17171f", d: "#0c0c12", l: "#20202b", e: "#17171f", i: "#4a3b4a", m: "#1d1d27", M: "#17171f",
  y: "#ffd21f", k: "#17171f", n: "#4d4150", p: "#22222d", T: "#17171f", t: "#17171f", s: "#17171f", S: "#17171f",
};
const ballerina: Coat = {
  ...black,
  q: "#f59cb8", Q: "#fbc4d4", x: "#ef9ab6", c: "#ff6f9f", B: "#ffd23f", z: "#f7a8c0",
};
const golden: Coat = {
  outline: "#6b4522",
  h: "#fae6c1", b: "#f8e1b8", d: "#e2b979", l: "#fffaf0", e: "#e8bd7c", i: "#f5b6a6", m: "#fffdf7", M: "#fdf1d8",
  y: "#5fa64a", k: "#1d2416", n: "#dc7f78", p: "#fffaf0", T: "#fcecce", t: "#fffaf0", s: "#efc98c", S: "#eabf7e",
};
/** Gucci. */
const goldenBlueEyes: Coat = { ...golden, y: "#4a9ff0", k: "#12304d" };
const siamese: Coat = {
  outline: "#2b1c17",
  h: "#f0e2cb", b: "#ecdcc2", d: "#cdb594", l: "#f8efdf", e: "#4a3128", i: "#7d574b", m: "#4a3128", M: "#6b4a3c",
  y: "#5cb8ff", k: "#12304d", n: "#2a1a15", p: "#4a3128", T: "#5a3c30", t: "#4a3128", s: "#ecdcc2", S: "#f0e2cb",
};
const grayTabby: Coat = {
  outline: "#23262e",
  h: "#aab0bb", b: "#a2a8b4", d: "#7a808d", l: "#e6e9ee", e: "#8b919d", i: "#e0a9a9", m: "#f1f3f6", M: "#c3c8d0",
  y: "#e8a93a", k: "#231a0c", n: "#cf7d7d", p: "#dfe3e9", T: "#a2a8b4", t: "#5d636f", s: "#5d636f", S: "#5d636f",
};
const brownTabby: Coat = {
  outline: "#2b1c13",
  h: "#b48a5c", b: "#a47f56", d: "#72543a", l: "#f6ecdb", e: "#96704b", i: "#e0a8a0",
  y: "#cfd65f", k: "#15110c", W: "#ffffff", n: "#c0686a", r: "#cf7637", o: "#4b1c22", g: "#d65a64", w: "#ffffff",
  p: "#d3b086", T: "#9a7650", s: "#59402b", S: "#4a3222", u: "#d9bd94",
};

/** The cats that can be picked in Keystatic. */
export const catLooks = {
  black: { label: "Black, short hair, yellow eyes", coat: black, shape: shorthair },
  ballerina: { label: "Black ballerina, pink tutu, yellow eyes", coat: ballerina, shape: meg },
  siamese: { label: "Siamese, dark face, blue eyes", coat: siamese, shape: shorthair },
  goldenPersian: { label: "Persian, golden white, blue eyes", coat: goldenBlueEyes, shape: persian },
  grayTabbyPersian: { label: "Persian, gray tiger stripes", coat: grayTabby, shape: persian },
  goldenKitten: { label: "Persian kitten, golden white", coat: golden, shape: kitten },
  brownTabbyKitten: { label: "Persian kitten, brown tiger stripes, meowing", coat: brownTabby, shape: ben },
} as const;

export type CatLook = keyof typeof catLooks;

/** Size of one frame in pixels. Paws are on the second to last row, and the cat is centered. */
export const FRAME_WIDTH = 30;
export const FRAME_HEIGHT = 20;
export const RUN_FRAMES = 4;
/** Frames in a strip: running, then sitting, a tail flick, a blink, and two for its pose. */
export const FRAMES = RUN_FRAMES + 5;

/** Draws all frames of a cat next to each other. */
export function drawCat(context: CanvasRenderingContext2D, look: CatLook) {
  const { coat, shape } = catLooks[look];

  [...shape.run, ...shape.sit, ...shape.pose].forEach((drawing, frame) => {
    const width = Math.max(...drawing.map((row) => row.length));
    const left = frame * FRAME_WIDTH + Math.floor((FRAME_WIDTH - width) / 2);
    const top = FRAME_HEIGHT - 1 - drawing.length;
    const filled = (x: number, y: number) => (drawing[y]?.[x] ?? ".") !== ".";

    for (let y = -1; y <= drawing.length; y++) {
      for (let x = -1; x <= width; x++) {
        const isEdge = filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1);
        if (!filled(x, y) && !isEdge) continue;
        context.fillStyle = filled(x, y) ? (coat[drawing[y][x]] ?? coat.outline) : coat.outline;
        context.fillRect(left + x, top + y, 1, 1);
      }
    }
  });
}
