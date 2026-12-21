"use client";

import { useEffect, useRef } from "react";
import { type CatLook, FRAMES, FRAME_HEIGHT, FRAME_WIDTH, drawCat } from "./cat-sprites";

/** Drawn larger than shown, so the pixels stay even at any size and angle. */
const SCALE = 8;

/** All frames of one cat in a row. The window around it shows one at a time. */
export function CatStrip({ look }: { look: CatLook }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) return;
    context.resetTransform();
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    context.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    drawCat(context, look);
  }, [look]);

  return <canvas ref={ref} width={FRAMES * FRAME_WIDTH * SCALE} height={FRAME_HEIGHT * SCALE} />;
}
