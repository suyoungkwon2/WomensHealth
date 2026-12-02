import type { CSSProperties } from "react";
import styles from "./mental.module.css";

/**
 * Thin-outlined speech bubble with a tail pointing down to (tx, tipY).
 * Drawn in SVG user units; fade it in with the scroll-bound `rv` helper via `timing`.
 */
export function SpeechBubble({
  x,
  y,
  w,
  h,
  tx,
  tipY,
  text,
  strokeWidth,
  fontSize,
  timing,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tx: number;
  tipY: number;
  text: string;
  strokeWidth: number;
  fontSize?: number;
  timing: { s: number; d: number };
}) {
  const r = 18;
  const d = `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${tx + 14}L${tx} ${tipY}L${tx - 14} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  const vars = { "--s": timing.s, "--d": timing.d } as CSSProperties;
  return (
    <g className={styles.rv} style={vars}>
      <path d={d} fill="var(--paper)" stroke="var(--ink)" strokeWidth={strokeWidth} strokeLinejoin="round" />
      <text
        x={x + w / 2}
        y={y + h / 2 + (fontSize ?? 26) * 0.35}
        textAnchor="middle"
        className={styles.svgBubble}
        style={fontSize ? { fontSize } : undefined}
      >
        {text}
      </text>
    </g>
  );
}
