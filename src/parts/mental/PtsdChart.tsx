"use client";

import type { CSSProperties } from "react";
import { SourceNote } from "@/components";
import { BovinCitation } from "./BovinCitation";
import { CHART, RESULT } from "./copy";
import {
  MAN_HEAD,
  MAN_MASK_D,
  MAN_TEAR,
  WOMAN_HEAD,
  WOMAN_MASK_D,
  WOMAN_TEAR,
} from "./avatarAssets";
import { PinnedScene, sceneTimeline } from "./PinnedScene";
import styles from "./mental.module.css";

type Kind = "w" | "m";
type Mode = "missed" | "detected" | "legend-missed" | "legend-detected";
type Badge = "yes" | "no";
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/**
 * Grid geometry (design units): cell pitch 84 × 76. The faces SVG scales to fit its box; both
 * groups share one viewBox width so faces are the same size in the women and men rows.
 */
const COL_W = 84;
const ROW_H = 76;
/** Real content width: 9 full pitches + one 67-wide cell, so the SVG has no empty column on its right. */
const VIEW_W = 9 * COL_W + 67;
/** Head offset inside a 67-wide cell, so paper (top right) and head line up. */
const HEAD = { w: { x: 0.4287, y: 6.4303 }, m: { x: 0.4268, y: 5.5284 } };

/** Shared symbols; every avatar `<use>`s these so 68 faces cost one copy of the artwork. */
function Defs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <g id="mh-w-head" fill="none" dangerouslySetInnerHTML={{ __html: WOMAN_HEAD }} />
        <g id="mh-w-tear" fill="none" dangerouslySetInnerHTML={{ __html: WOMAN_TEAR }} />
        <path id="mh-w-mask" d={WOMAN_MASK_D} />
        <g id="mh-m-head" fill="none" dangerouslySetInnerHTML={{ __html: MAN_HEAD }} />
        <g id="mh-m-tear" fill="none" dangerouslySetInnerHTML={{ __html: MAN_TEAR }} />
        <path id="mh-m-mask" d={MAN_MASK_D} />
      </defs>
    </svg>
  );
}

/**
 * The questionnaire paper behind a person. When the result is revealed its three lines turn into a
 * round badge: green with a check = detected by the screening, red with a cross = missed by it.
 * The badge sits in the strip of paper above and beside the head, so the head never covers it (and
 * the opaque head mask drawn after it keeps it from showing through).
 */
function Paper({ badge }: { badge: Badge }) {
  return (
    <g>
      <rect x="37.6" y="0.75" width="28.5" height="38.5" rx="1.25" fill="var(--paper)" stroke="var(--mh-edge)" strokeWidth="1.5" />
      <g className={styles.paperLines}>
        <rect x="44.85" y="9" width="18" height="1.5" fill="var(--mh-edge)" />
        <rect x="44.85" y="16" width="18" height="1.5" fill="var(--mh-edge)" />
        <rect x="44.85" y="23" width="12" height="1.5" fill="var(--mh-edge)" />
      </g>
      <g className={styles.badge}>
        <circle cx="56" cy="11" r="6" fill={badge === "yes" ? "var(--mh-yes)" : "var(--mh-no)"} />
        <path
          d={badge === "yes" ? "M53 11.2L55.2 13.4L59.2 8.8" : "M53.5 8.5L58.5 13.5M58.5 8.5L53.5 13.5"}
          fill="none"
          stroke="var(--paper)"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

/**
 * One avatar. Layer order matters: paper (+ badge) → opaque head mask → head (→ tear).
 *   missed   : stays vivid with tears; its paper lines become a red cross badge
 *   detected : fades and loses the tears; its paper lines become a green check badge
 * `row` makes the rows start a hair apart so the change reads as one soft wave, not a stagger.
 */
function Avatar({ kind, x, y, row = 0, mode }: { kind: Kind; x: number; y: number; row?: number; mode: Mode }) {
  const detected = mode === "detected" || mode === "legend-detected";
  const h = HEAD[kind];
  const cls =
    mode === "detected" ? styles.av : mode === "missed" ? styles.avMissed : mode === "legend-detected" ? styles.avFaded : styles.avMissedStatic;
  const animated = mode === "detected" || mode === "missed";
  return (
    <g transform={`translate(${x} ${y})`} className={cls} style={animated ? vars({ "--row": row }) : undefined}>
      <Paper badge={detected ? "yes" : "no"} />
      <use href={`#mh-${kind}-mask`} className={styles.mask} />
      <g transform={`translate(${h.x} ${h.y})`}>
        <use href={`#mh-${kind}-head`} className={styles.head} />
        <use href={`#mh-${kind}-tear`} className={styles.tear} />
      </g>
    </g>
  );
}

function Faces({
  kind,
  total,
  missed,
  cols,
  label,
}: {
  kind: Kind;
  total: number;
  missed: number;
  cols: number;
  label: string;
}) {
  const rows = Math.ceil(total / cols);
  return (
    <svg
      className={styles.faces}
      viewBox={`0 0 ${VIEW_W} ${rows * ROW_H}`}
      preserveAspectRatio="xMinYMid meet"
      role="img"
      aria-label={label}
    >
      {Array.from({ length: total }, (_, n) => {
        const row = Math.floor(n / cols);
        return (
          <Avatar
            key={n}
            kind={kind}
            x={(n % cols) * COL_W}
            y={row * ROW_H}
            row={row}
            // The first `missed` avatars stay vivid; all the others are the ones the screen detected.
            mode={n < missed ? "missed" : "detected"}
          />
        );
      })}
    </svg>
  );
}

/**
 * Timeline, in px of scrolling while the stage is pinned. The chart is on the stage from the start;
 * two floating cards pass over it one after the other with a stretch of clear chart between them.
 *   0 – ~1230     card 1 ("A larger share of women were missed") passes and leaves
 *   1300 – 1650   ONE short window in which every detected avatar changes together
 *   1650 – 1950   the percentages appear (in the left column, not covered by a card)
 *   ~1730 – ~2970 card 2 ("Same questionnaire. …") passes and leaves
 *   2970 – 3800   the complete chart holds
 */
const TOTAL = 3800;
const GAP_DVH = 90;
const tl = sceneTimeline(0, TOTAL, 2 + GAP_DVH / 100);
const { px } = tl;
const T = { stats: { s: px(1650), d: px(300) } };
const CHART_VARS = {
  "--g": `clamp(0, calc((var(--p) - ${px(1300)}) / ${px(350)}), 1)`,
};

const pct = (a: number, b: number) => Math.round((a / b) * 100);

function Stats({ group, tone }: { group: { label: string; total: number; missed: number }; tone: string }) {
  return (
    <>
      <p className={`t-h3 ${tone}`}>{group.label}</p>
      <div className={styles.rv} style={vars({ "--s": T.stats.s, "--d": T.stats.d })}>
        <p className={`t-stat ${styles.pct}`}>{pct(group.missed, group.total)}%</p>
        <p className={`t-body ${styles.count}`}>
          {group.missed} of {group.total} missed
        </p>
      </div>
    </>
  );
}

function LegendFace({ mode }: { mode: Mode }) {
  return (
    <svg className={styles.legendFace} viewBox="0 0 67 63" aria-hidden>
      <Avatar kind="w" x={0} y={0} mode={mode} />
    </svg>
  );
}

export function PtsdChart() {
  const { women, men } = CHART;

  return (
    <PinnedScene
      cards={[
        { title: RESULT.title, text: <p>{RESULT.body}</p> },
        { title: CHART.title.join(" "), text: <p>{CHART.subtitle}</p> },
      ]}
      cardGapDvh={GAP_DVH}
      runwayDvh={tl.runwayDvh}
      style={vars(CHART_VARS)}
    >
      <Defs />
      {/* Women above men. Numbers and legend are in the left column, faces fill the right.
          The whole block (left column + faces) is centered as one group. */}
      <div className={styles.chart}>
        <div className={styles.statsCell}>
          <Stats group={women} tone={styles.toneWomen} />
        </div>
        <Faces
          kind="w"
          total={women.total}
          missed={women.missed}
          cols={9}
          label={`${women.total} women with clinically confirmed PTSD: ${women.missed} missed by screening, ${women.total - women.missed} detected.`}
        />

        <div className={`${styles.statsCell} ${styles.statsCellMen}`}>
          <Stats group={men} tone={styles.toneMen} />
          <ul className={styles.legend} aria-label="Legend">
            <li className={`t-body ${styles.legendItem}`}>
              <LegendFace mode="legend-missed" />
              {CHART.legendMissed}
            </li>
            <li className={`t-body ${styles.legendItem}`}>
              <LegendFace mode="legend-detected" />
              {CHART.legendDetected}
            </li>
          </ul>
        </div>
        <Faces
          kind="m"
          total={men.total}
          missed={men.missed}
          cols={10}
          label={`${men.total} men with clinically confirmed PTSD: ${men.missed} missed by screening, ${men.total - men.missed} detected.`}
        />

        {/* Shared narrow source bar: only the source */}
        <SourceNote>
          <BovinCitation />
        </SourceNote>
      </div>
    </PinnedScene>
  );
}
