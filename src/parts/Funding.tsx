"use client";

import {
  ScrollySection,
  ScrollyStage,
  ScrollyStep,
  SourceNote,
  TextOverlay,
} from "@/components";
import { FundingGraphic } from "./funding/FundingGraphic";
import { FUNDING_STEPS } from "./funding/steps";
import styles from "./funding/Funding.module.css";

/**
 * Part: Funding. Owner edits ONLY this file (plus new files under src/parts/funding/).
 *   - Story text + sources → funding/steps.tsx (one entry per Figma frame 03-1 … 03-9)
 *   - Graphics             → funding/FundingGraphic.tsx (one slot per step)
 */
export function FundingPart() {
  return (
    <ScrollySection id="funding" part>
      <ScrollyStage>
        {(step) => {
          const source = FUNDING_STEPS[step]?.source;
          return (
            <>
              <FundingGraphic step={step} />
              {source && <SourceNote>{source}</SourceNote>}
            </>
          );
        }}
      </ScrollyStage>
      {FUNDING_STEPS.map((s) => (
        <ScrollyStep key={s.id} className={
            s.scrub
              ? styles.scrub
              : s.hold
                ? styles.hold
                : s.short
                  ? styles.short
                  : s.dvh
                    ? styles[`dvh${s.dvh}`]
                    : s.align === "bottom"
                      ? styles.stepBottom
                      : undefined
          }>
          {(s.title || s.body) && !s.pinned && (
            <TextOverlay
              variant={s.variant}
              title={s.title}
              className={
                s.size === "small"
                  ? styles.cardSmall
                  : s.align === "left"
                    ? styles.cardLeft
                    : s.align === "right"
                      ? styles.cardRight
                      : undefined
              }
            >
              {s.body?.map((p, j) => <p key={j}>{p}</p>)}
            </TextOverlay>
          )}
        </ScrollyStep>
      ))}
    </ScrollySection>
  );
}
