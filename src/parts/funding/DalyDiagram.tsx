"use client";

import styles from "./DalyDiagram.module.css";

/**
 * Figma 03-4 "What the dollar amounts leave out": a schematic life line that explains DALYs.
 * Years in good health → health lost through disability (hatched) → life lost through premature
 * death. Together the last two are the "disease burden", measured in DALYs.
 *
 * It is built up over three scroll steps (`stage`), so each part can be read before the next one:
 *   1  years in good health
 *   2  + health lost through disability
 *   3  + life lost through premature death, and the "disease burden" bracket
 *
 * Monotone on purpose: orange is the women color elsewhere in Part 3, so it would suggest the burden is
 * about women. Coordinates are the Figma "Visual" frame (980 × 560); the viewBox crops it to the drawing.
 * Nothing is to scale. The bar edges and the Death line are exactly as tall as the bar (y 220 → 266),
 * so nothing sticks out of it. The four boundary labels (Birth, Illness begins, Death, Expected lifespan)
 * sit in one row just above the bar, in time order.
 */
export type DalyStage = 1 | 2 | 3;

const BAR_TOP = 220;
const BAR_BOTTOM = 266;

export function DalyDiagram({ active, stage }: { active: boolean; stage: DalyStage }) {
  // a part is shown once the scene is on screen and the reader has reached its stage
  const show = (min: DalyStage) => (active && stage >= min ? true : undefined);

  return (
    <svg
      className={styles.svg}
      viewBox="20 40 920 380"
      role="img"
      aria-label="Schematic timeline from birth to expected lifespan. First, years in good health. Once an illness begins, health is lost through disability. After death, life is lost through premature death. The disability and premature death together are the disease burden, measured in disability-adjusted life years (DALYs): one DALY is one year of healthy life lost."
    >
      <defs>
        {/* diagonal hatching for the years lived with disability */}
        <pattern id="daly-hatch" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(45)">
          <line className={styles.hatch} x1="0" y1="0" x2="0" y2="9" />
        </pattern>
      </defs>

      {/* 1 — birth and the years in good health */}
      <g className={styles.part} data-on={show(1)}>
        <rect className={styles.good} x={40} y={BAR_TOP} width={440} height={BAR_BOTTOM - BAR_TOP} />
        <text className={styles.soft} x={260} y={247} textAnchor="middle">
          Years in good health
        </text>
        <text className={styles.small} x={40} y={212}>
          Birth
        </text>
      </g>

      {/* 2 — the illness begins: health lost through disability */}
      <g className={styles.part} data-on={show(2)}>
        <rect className={styles.disabilityFill} x={480} y={BAR_TOP} width={180} height={BAR_BOTTOM - BAR_TOP} />
        <rect className={styles.disabilityHatch} x={480} y={BAR_TOP} width={180} height={BAR_BOTTOM - BAR_TOP} />
        <text className={styles.small} x={480} y={212} textAnchor="middle">
          Illness begins
        </text>
        <line className={styles.rule} x1={570} x2={570} y1={162} y2={BAR_TOP} />
        <text className={styles.callout} x={564} y={127}>
          Health lost through
        </text>
        <text className={styles.callout} x={564} y={147}>
          disability
        </text>
      </g>

      {/* 3 — death: life lost through premature death, up to the expected lifespan */}
      <g className={styles.part} data-on={show(3)}>
        <rect className={styles.premature} x={660} y={BAR_TOP} width={240} height={BAR_BOTTOM - BAR_TOP} />
        <line className={styles.death} x1={660} x2={660} y1={BAR_TOP} y2={BAR_BOTTOM} />
        <text className={styles.deathLabel} x={660} y={212} textAnchor="middle">
          Death
        </text>
        <line className={styles.rule} x1={780} x2={780} y1={102} y2={BAR_TOP} />
        <text className={styles.callout} x={774} y={67}>
          Life lost through
        </text>
        <text className={styles.callout} x={774} y={87}>
          premature death
        </text>
        <text className={styles.small} x={900} y={212} textAnchor="end">
          Expected lifespan
        </text>
      </g>

      {/* 3, a moment later — together they are the disease burden, measured in DALYs */}
      <g className={`${styles.part} ${styles.later}`} data-on={show(3)}>
        <path className={styles.bracket} d="M 480 296 V 306 H 900 V 296 M 690 306 V 324" />
        <text className={styles.title} x={690} y={357} textAnchor="middle">
          Disease burden
        </text>
        <text className={styles.soft} x={690} y={382} textAnchor="middle">
          Measured in DALYs
        </text>
        <text className={styles.soft} x={690} y={402} textAnchor="middle">
          1 DALY = 1 year of healthy life lost
        </text>
      </g>
    </svg>
  );
}
