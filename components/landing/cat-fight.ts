import { noise } from "./noise";

/**
 * The dust cloud two cats disappear into when they bump into each other, like in an
 * old cartoon. Drawn in the same pixels as the cats. The cats themselves stay on the
 * page right behind it, so their heads and tails stick out.
 */

/** Dark enough to keep white text readable when a fight breaks out behind it. */
const smoke = { edge: "#222c45", shade: "#46526f", light: "#66738f" };

/** What flies out of the cloud. */
const signs = {
  star: ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", ".#...#."],
  bang: ["##", "##", "##", "##", "..", "##"],
};
export type Sign = keyof typeof signs;

const fillCircle = (context: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
  const [middle, center, size] = [Math.round(x), Math.round(y), Math.round(radius)];
  for (let row = -size; row <= size; row++) {
    // The extra bit keeps single pixels from sticking out at the top and bottom.
    const half = Math.round(Math.sqrt(size * size + size * 0.8 - row * row));
    context.fillRect(middle - half, center + row, half * 2 + 1, 1);
  }
};

/** Loose bits of smoke, and the lumps the cloud is made of. */
export function drawSmoke(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  context.fillStyle = smoke.shade;
  fillCircle(context, x, y, radius);
  if (radius < 2) return;
  context.fillStyle = smoke.light;
  fillCircle(context, x - radius * 0.15, y - radius * 0.25, radius * 0.7);
}

/** `size` is around 1 when it's fully grown. Every `step` is the next drawing of the animation. */
export function drawCloud(context: CanvasRenderingContext2D, x: number, y: number, size: number, step: number) {
  /** Lumps on a circle around the middle, a bit different in every drawing. */
  const ring = (amount: number, turn: number, distance: number, radius: number) =>
    Array.from({ length: amount }, (_, i) => {
      const seed = step * 20 + amount + i;
      const direction = (i / amount) * 2 * Math.PI + step * turn;
      const reach = (distance + noise(seed) * 3.5) * size;
      return {
        x: x + Math.cos(direction) * reach,
        y: y + Math.sin(direction) * reach * 0.8,
        radius: (radius + noise(seed + 0.5) * 3) * size,
      };
    });
  const outer = ring(7, 0.35, 9, 4);
  context.fillStyle = smoke.edge;
  for (const lump of outer) fillCircle(context, lump.x, lump.y, lump.radius + 1);
  for (const lump of outer) drawSmoke(context, lump.x, lump.y, lump.radius);
  drawSmoke(context, x, y, 9 * size);
  // The ones on top only have an edge on their shadow side, like creases.
  for (const lump of ring(4, -0.6, 4, 3)) {
    context.fillStyle = smoke.edge;
    fillCircle(context, lump.x + 1, lump.y + 1, lump.radius);
    drawSmoke(context, lump.x, lump.y, lump.radius);
  }
}

export function drawSign(context: CanvasRenderingContext2D, x: number, y: number, sign: Sign, color: string) {
  const drawing = signs[sign];
  const [left, top] = [Math.round(x - drawing[0].length / 2), Math.round(y - drawing.length / 2)];
  context.fillStyle = color;
  drawing.forEach((row, down) =>
    [...row].forEach((dot, across) => dot === "#" && context.fillRect(left + across, top + down, 1, 1)),
  );
}
