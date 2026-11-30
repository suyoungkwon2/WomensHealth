"use client";

import styles from "./DalyDiagram.module.css";

/**
 * Figma 03-4 "What the dollar amounts leave out": a schematic life line that explains DALYs.
 * Years in good health → health lost through disability (hatched) → life lost through premature
 * death. Together the last two are the "disease burden", measured in DALYs.
 *
 * Monotone on purpose: orange is the women color elsewhere in Part 3, so it would suggest
 * the burden is about women. Coordinates are the Figma "Visual" frame (980 × 560); the viewBox crops it to the drawing.
 * It is a schematic, so nothing is to scale (the note says so). The parts appear one after another
 * when the step becomes active.
 */
export function DalyDiagram({ active }: { active: boolean }) {
  const on = active ? true : undefined;
  return (
    <svg
      className={styles.svg}
      viewBox="20 40 920 440"
      role="img"
      aria-label="Schematic timeline from birth to expected lifespan. First, years in good health. After a condition's onset, health is lost through disability. After death, life is lost through premature death. The disability and premature death together are the disease burden, measured in disability-adjusted life years (DALYs): one DALY is one year of healthy life lost."
      data-on={on}
    >
      <defs>
        {/* diagonal hatching for the years lived with disability */}
        <pattern id="daly-hatch" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(45)">
          <line className={styles.hatch} x1="0" y1="0" x2="0" y2="9" />
        </pattern>
      </defs>

      {/* 1 — the life line: birth, years in good health */}
      <g className={styles.part} style={{ ["--i" as string]: 0 }}>
        <line className={styles.rule} x1={40} x2={40} y1={206} y2={272} />
        <rect className={styles.good} x={40} y={220} width={440} height={46} />
        <text className={styles.soft} x={260} y={247} textAnchor="middle">
          Years in good health
        </text>
        <text className={styles.small} x={40} y={291}>
          Birth
        </text>
        <text className={styles.small} x={900} y={291} textAnchor="end">
          Expected lifespan
        </text>
        <line className={styles.ruleDashed} x1={900} x2={900} y1={206} y2={272} />
      </g>

      {/* 2 — onset: health lost through disability */}
      <g className={styles.part} style={{ ["--i" as string]: 1 }}>
        <rect className={styles.disabilityFill} x={480} y={220} width={180} height={46} />
        <rect className={styles.disabilityHatch} x={480} y={220} width={180} height={46} />
        <text className={styles.tiny} x={480} y={214} textAnchor="middle">
          Onset
        </text>
        <line className={styles.rule} x1={570} x2={570} y1={162} y2={220} />
        <text className={styles.callout} x={564} y={127}>
          Health lost through
        </text>
        <text className={styles.callout} x={564} y={147}>
          disability
        </text>
      </g>

      {/* 3 — death: life lost through premature death */}
      <g className={styles.part} style={{ ["--i" as string]: 2 }}>
        <rect className={styles.premature} x={660} y={220} width={240} height={46} />
        <line className={styles.death} x1={660} x2={660} y1={186} y2={272} />
        <circle className={styles.deathDot} cx={660} cy={182} r={4} />
        <text className={styles.deathLabel} x={650} y={186} textAnchor="end">
          Death
        </text>
        <line className={styles.rule} x1={780} x2={780} y1={102} y2={220} />
        <text className={styles.callout} x={774} y={67}>
          Life lost through
        </text>
        <text className={styles.callout} x={774} y={87}>
          premature death
        </text>
      </g>

      {/* 4 — together they are the disease burden, measured in DALYs */}
      <g className={styles.part} style={{ ["--i" as string]: 3 }}>
        <path className={styles.bracket} d="M 480 296 V 306 H 900 V 296 M 690 306 V 324" />
        <text className={styles.title} x={690} y={357} textAnchor="middle">
          Disease burden
        </text>
        <text className={styles.soft} x={690} y={382} textAnchor="middle">
          Measured in DALYs — 1 DALY = 1 year of healthy life lost
        </text>
      </g>

      <g className={styles.part} style={{ ["--i" as string]: 3 }}>
        <text className={styles.small} x={40} y={469}>
          Schematic, not to scale. The study uses 2015 U.S. burden estimates.
        </text>
      </g>
    </svg>
  );
}
