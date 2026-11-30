"use client";

import type { CSSProperties } from "react";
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
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/** Grid geometry (avatar cell pitch 84 × 76, design units). The faces SVG scales to fit its box. */
const COL_W = 84;
const ROW_H = 76;
/** Both groups share one viewBox width so faces are the same size in the women and men rows. */
const VIEW_W = 10 * COL_W;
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

function Paper() {
  return (
    <g className={styles.paper}>
      <rect x="37.6" y="0.75" width="28.5" height="38.5" rx="1.25" fill="var(--paper)" stroke="var(--mh-edge)" strokeWidth="1.5" />
      <rect x="44.85" y="9" width="18" height="1.5" fill="var(--mh-edge)" />
      <rect x="44.85" y="16" width="18" height="1.5" fill="var(--mh-edge)" />
      <rect x="44.85" y="23" width="12" height="1.5" fill="var(--mh-edge)" />
    </g>
  );
}

/**
 * One avatar. Layer order matters: paper → opaque head mask → head (→ tear).
 * `k` = order in which a detected avatar is revealed; undefined = never revealed.
 */
function Avatar({
  kind,
  x,
  y,
  k,
  faded,
}: {
  kind: Kind;
  x: number;
  y: number;
  k?: number;
  faded?: boolean;
}) {
  const detected = k !== undefined || faded;
  const h = HEAD[kind];
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={faded ? styles.avFaded : styles.av}
      style={k !== undefined ? vars({ "--k": k }) : undefined}
    >
      {detected && <Paper />}
      {detected && <use href={`#mh-${kind}-mask`} className={styles.mask} />}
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
  className,
  label,
}: {
  kind: Kind;
  total: number;
  missed: number;
  cols: number;
  className: string;
  label: string;
}) {
  const rows = Math.ceil(total / cols);
  return (
    <svg
      className={`${styles.faces} ${className}`}
      viewBox={`0 0 ${VIEW_W} ${rows * ROW_H}`}
      preserveAspectRatio="xMinYMin meet"
      role="img"
      aria-label={label}
    >
      {Array.from({ length: total }, (_, n) => (
        <Avatar
          key={n}
          kind={kind}
          x={(n % cols) * COL_W}
          y={Math.floor(n / cols) * ROW_H}
          // The first `missed` avatars stay vivid; the rest are revealed in reading order.
          k={n < missed ? undefined : n - missed}
        />
      ))}
    </svg>
  );
}

/**
 * Timeline. The text card passes over the stage first (all faces still vivid, 1100px of
 * scrolling), then the animation runs over 5455px: women → their stats → men →
 * their stats → hold.
 */
const tl = sceneTimeline(1100, 5455);
const { at, span } = tl;
/** Group progress (0→1) inside the track progress. */
const GROUP_VARS = {
  "--pw": `clamp(0, calc((var(--p) - ${at(0.06)}) / ${span(0.26)}), 1)`,
  "--pm": `clamp(0, calc((var(--p) - ${at(0.4)}) / ${span(0.38)}), 1)`,
};

const pct = (a: number, b: number) => Math.round((a / b) * 100);

function Stats({
  group,
  tone,
  start,
}: {
  group: { label: string; total: number; missed: number };
  tone: string;
  start: number;
}) {
  return (
    <div className={styles.stats}>
      <p className={`t-h3 ${tone}`}>{group.label}</p>
      <div className={styles.rv} style={vars({ "--s": at(start), "--d": span(0.05) })}>
        <p className={`t-stat ${styles.pct}`}>{pct(group.missed, group.total)}%</p>
        <p className={`t-body ${styles.count}`}>
          {group.missed} of {group.total} missed
        </p>
      </div>
    </div>
  );
}

function LegendFace({ faded }: { faded?: boolean }) {
  return (
    <svg className={styles.legendFace} viewBox="0 0 67 63" aria-hidden>
      <Avatar kind="w" x={0} y={0} faded={faded} />
    </svg>
  );
}

export function PtsdChart() {
  const { women, men } = CHART;

  return (
    <PinnedScene
      cards={[{ title: RESULT.title, text: <p>{RESULT.body}</p> }]}
      runwayDvh={tl.runwayDvh}
      style={vars(GROUP_VARS)}
    >
      <Defs />
      <div className={styles.chart}>
        <header className={styles.chartHead}>
          <p className={`t-label ${styles.chartEyebrow}`}>{CHART.eyebrow}</p>
          <h2 className={`t-stage-title ${styles.chartTitle}`}>
            {CHART.title[0]} {CHART.title[1]}
          </h2>
          <p className={`t-body ${styles.chartSubtitle}`}>{CHART.subtitle}</p>
        </header>

        <div className={styles.groups}>
          <section className={`${styles.group} ${styles.groupWomen}`}>
            <Stats group={women} tone={styles.toneWomen} start={0.32} />
            <Faces
              kind="w"
              total={women.total}
              missed={women.missed}
              cols={9}
              className={styles.rowWomen}
              label={`${women.total} women with clinically confirmed PTSD: ${women.missed} missed by screening, ${women.total - women.missed} detected.`}
            />
          </section>
          <section className={`${styles.group} ${styles.groupMen}`}>
            <Stats group={men} tone={styles.toneMen} start={0.78} />
            <Faces
              kind="m"
              total={men.total}
              missed={men.missed}
              cols={10}
              className={styles.rowMen}
              label={`${men.total} men with clinically confirmed PTSD: ${men.missed} missed by screening, ${men.total - men.missed} detected.`}
            />
          </section>
        </div>

        <footer className={styles.chartFoot}>
          <div className={styles.legend}>
            <span className={`t-body ${styles.legendItem}`}>
              <LegendFace />
              {CHART.legendMissed}
            </span>
            <span className={`t-body ${styles.legendItem}`}>
              <LegendFace faded />
              {CHART.legendDetected}
            </span>
          </div>
          <p className="t-caption">{CHART.footer}</p>
        </footer>
      </div>
    </PinnedScene>
  );
}
