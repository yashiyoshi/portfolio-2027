"use client";

import * as m from "motion/react-m";
import { memo } from "react";
import type { KeySpec } from "./layout";

type KeyProps = KeySpec & {
  isDown: boolean;
  /** Turns yellow. Used for the letters of the name. */
  isLit: boolean;
  /** Place in the drop-in sequence when the page loads. */
  order: number;
  onHover: (code: string | null) => void;
  onPress: (code: string, key: HTMLElement) => void;
};

function toneFor({ code, tool, isLit }: Pick<KeyProps, "code" | "tool" | "isLit">) {
  if (isLit) return "lit";
  if (tool) return tool.logo || tool.image ? "logo" : "name";
  return /^(Key|Digit|Space)/.test(code) ? "letter" : "mod";
}

export const Key = memo(function Key({ code, legend, width, tool, isDown, isLit, order, onHover, onPress }: KeyProps) {
  return (
    <div className="key" style={{ "--w": width, "--drop": order } as React.CSSProperties}>
      <div
        data-key={code}
        data-tone={toneFor({ code, tool, isLit })}
        className="key-body"
        onPointerEnter={(event) => event.pointerType === "mouse" && onHover(code)}
        onPointerLeave={(event) => event.pointerType === "mouse" && onHover(null)}
        onPointerDown={(event) => onPress(code, event.currentTarget)}
      >
        <div className="key-wall" />
        <m.div
          className="key-cap"
          initial={false}
          animate={{ y: isDown ? "11%" : "0%" }}
          transition={{ type: "spring", stiffness: 1100, damping: 26, mass: 0.6 }}
        >
          <Legend legend={legend} tool={tool} />
        </m.div>
      </div>
    </div>
  );
});

function Legend({ legend, tool }: Pick<KeySpec, "legend" | "tool">) {
  if (tool?.image) {
    // eslint-disable-next-line @next/next/no-img-element -- small, often SVG, and nothing to optimize
    return <img src={tool.image} alt="" className="key-logo object-contain" draggable={false} />;
  }
  if (tool?.logo) {
    return (
      <svg viewBox="0 0 24 24" fill={tool.logo.color} className="key-logo">
        <path d={tool.logo.path} />
      </svg>
    );
  }
  const text = tool?.name ?? legend;
  return <span className={text.length > 1 ? "key-word" : "key-letter"}>{text}</span>;
}
