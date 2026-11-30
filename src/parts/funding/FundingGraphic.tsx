"use client";

import { FUNDING_STEPS } from "./steps";
import styles from "./FundingGraphic.module.css";

/**
 * Pinned graphic for the Funding part — one slot per step (Figma frames 03-1 … 03-9).
 * Every slot stays mounted and fades in/out with CSS, so transitions are smooth.
 * Data visualizations are not built yet: each slot is an empty placeholder.
 * Build each scene's real graphic in its own component and drop it in below.
 */
export function FundingGraphic({ step }: { step: number }) {
  return (
    <div className={styles.root}>
      {FUNDING_STEPS.map((s, i) => (
        <div
          key={s.id}
          className={styles.scene}
          data-active={i === step || undefined}
          aria-hidden={i !== step}
        >
          {/* TODO: replace with the real graphic for this scene */}
          <div className={styles.placeholder}>
            <span className="t-label">graphic · {s.id}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
