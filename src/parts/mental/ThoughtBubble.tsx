import type { CSSProperties } from "react";
import styles from "./mental.module.css";

/** Cloud = overlapping circles (cx, cy, r) around its center, plus a filler so there is no hole inside. */
const CLOUD: ReadonlyArray<readonly [number, number, number]> = [
  [-82, 8, 18],
  [-62, -12, 20],
  [-22, -18, 22],
  [22, -16, 22],
  [60, -12, 20],
  [92, 2, 18],
  [66, 16, 19],
  [28, 20, 20],
  [-10, 20, 20],
  [-48, 17, 19],
];
const FILLER = { cx: 0, cy: 2, rx: 84, ry: 22 };

/**
 * Thought bubble: a soft cloud with the text centered in it, and a trail of small circles
 * (small near the head, bigger toward the cloud) that leads to the person who is thinking.
 *
 * The outline is drawn as "ink circles slightly larger than the white ones", so the whole cloud
 * has one continuous outline of exactly `strokeWidth` and no lines inside it.
 * Fades in with the scroll-bound `rv` helper via `timing`.
 */
export function ThoughtBubble({
  cx,
  cy,
  scale = 1,
  trail,
  text,
  strokeWidth,
  fontSize = 24,
  timing,
}: {
  /** Center of the cloud (board units). */
  cx: number;
  cy: number;
  /** Uniform size of the cloud; the outline keeps its `strokeWidth`. */
  scale?: number;
  /** Trail circles [x, y, r] in board units, ordered from the head up to the cloud. */
  trail: ReadonlyArray<readonly [number, number, number]>;
  text: string;
  strokeWidth: number;
  fontSize?: number;
  timing: { s: number; d: number };
}) {
  const vars = { "--s": timing.s, "--d": timing.d } as CSSProperties;
  return (
    <g className={styles.rv} style={vars}>
      <g transform={`translate(${cx} ${cy})`}>
        <g transform={`scale(${scale})`}>
          {CLOUD.map(([x, y, r]) => (
            <circle key={`o${x},${y}`} cx={x} cy={y} r={r + strokeWidth / scale} fill="var(--ink)" />
          ))}
          {CLOUD.map(([x, y, r]) => (
            <circle key={`f${x},${y}`} cx={x} cy={y} r={r} fill="var(--paper)" />
          ))}
          <ellipse {...FILLER} fill="var(--paper)" />
        </g>
        <text
          x={0}
          y={fontSize * 0.35 + 2}
          textAnchor="middle"
          className={styles.svgBubble}
          style={{ fontSize }}
        >
          {text}
        </text>
      </g>
      {trail.map(([x, y, r]) => (
        <circle key={`t${x},${y}`} cx={x} cy={y} r={r} fill="var(--paper)" stroke="var(--ink)" strokeWidth={strokeWidth} />
      ))}
    </g>
  );
}
