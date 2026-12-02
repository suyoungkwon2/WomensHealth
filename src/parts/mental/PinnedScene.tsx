"use client";

import { Fragment, useRef, type CSSProperties, type ReactNode } from "react";
import { ScrollyStage, ScrollyStep, TextOverlay } from "@/components";
import { useScrollProgress } from "./useScrollProgress";
import styles from "./mental.module.css";

/**
 * One pinned illustration with a floating text card scrolling over it
 * (same pattern as the shared ScrollySection, but the stage ends with its scene):
 *
 *   stage ........ pinned for the whole scene ..............................
 *   lead (65dvh) → one step (100dvh) per text card, each passing over the stage → runway
 *
 * `--p` (0→1, set by useScrollProgress) runs while the stage is pinned.
 */

/** Pixel layout assumptions at a 900px-high viewport (stage = 845px). */
const VIEWPORT = 900;
const STAGE = 845;
const LEAD = 0.65;

/**
 * Maps an animation written as u∈[0,1] over `travelPx` of scrolling onto track
 * progress, starting after `startPx` of scrolling (the text card passing over the stage).
 */
export function sceneTimeline(startPx: number, travelPx: number, steps = 1) {
  const total = startPx + travelPx;
  return {
    /** Absolute scroll distance (px) as track progress. */
    px: (n: number) => Number((n / total).toFixed(4)),
    at: (u: number) => Number(((startPx + u * travelPx) / total).toFixed(4)),
    span: (d: number) => Number(((d * travelPx) / total).toFixed(4)),
    /** Runway length (in dvh) that gives exactly `total` px of pinned scrolling. */
    runwayDvh: Math.round(((total + STAGE) / VIEWPORT - (LEAD + steps)) * 100),
  };
}

export type SceneCard = { title: string; text: ReactNode };

export function PinnedScene({
  cards,
  cardGapDvh = 0,
  runwayDvh,
  className,
  style,
  children,
}: {
  /** Floating text cards, in reading order. Each one is a full-height step that scrolls over the stage. */
  cards: SceneCard[];
  /** Extra empty scroll (in dvh) between two cards, so the stage can be looked at on its own. */
  cardGapDvh?: number;
  runwayDvh: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  useScrollProgress(track);

  return (
    <div
      ref={track}
      className={[styles.track, className].filter(Boolean).join(" ")}
      style={style}
    >
      {/* The shared stage overhangs its section by one screen; keep its own height here. */}
      <ScrollyStage className={styles.caseStage}>{children}</ScrollyStage>

      <div className={styles.caseFlow}>
        <div className={styles.caseLead} aria-hidden />
        {cards.map((c, i) => (
          <Fragment key={c.title}>
            {i > 0 && cardGapDvh > 0 && <div style={{ height: `${cardGapDvh}dvh` }} aria-hidden />}
            <ScrollyStep>
              <TextOverlay variant="light" title={c.title}>
                {c.text}
              </TextOverlay>
            </ScrollyStep>
          </Fragment>
        ))}
        <div style={{ height: `${runwayDvh}dvh` }} aria-hidden />
      </div>
    </div>
  );
}
