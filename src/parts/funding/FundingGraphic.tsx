"use client";

import { CoinChart, type CoinStage } from "./CoinChart";
import { FUNDING_STEPS } from "./steps";
import styles from "./FundingGraphic.module.css";

const FIRST_CHART_STEP = FUNDING_STEPS.findIndex((s) => s.chart);
const LAST_STAGE = Math.max(...FUNDING_STEPS.map((s) => s.chart ?? 0)) as CoinStage;

/**
 * Pinned graphic for the Funding part.
 *  - Steps with `chart` 1–3 show the coin chart (it animates between stages).
 *  - `chart: 0` shows nothing, so a full-width text card has a clean backdrop.
 *  - Steps without `chart` still show an empty placeholder slot until their graphic is built.
 * Every slot stays mounted and fades in/out with CSS, so transitions are smooth.
 */
export function FundingGraphic({ step }: { step: number }) {
  const chart = FUNDING_STEPS[step]?.chart;
  // When the chart is hidden, keep it in the stage it was last in so it fades out in place.
  const stage: CoinStage = chart ? chart : step < FIRST_CHART_STEP ? 1 : LAST_STAGE;

  return (
    <div className={styles.root}>
      <div className={styles.scene} data-active={chart ? true : undefined}>
        <CoinChart stage={stage} visible={Boolean(chart)} />
      </div>

      {FUNDING_STEPS.map((s, i) =>
        s.chart === undefined ? (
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
        ) : null,
      )}
    </div>
  );
}
