"use client";

import {
  ScrollySection,
  ScrollyStage,
  ScrollyStep,
  SourceNote,
  StageTitle,
  TextOverlay,
} from "@/components";
import { FundingGraphic } from "./funding/FundingGraphic";
import { FUNDING_STEPS } from "./funding/steps";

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
              <StageTitle>Funding</StageTitle>
              <FundingGraphic step={step} />
              {source && <SourceNote>{source}</SourceNote>}
            </>
          );
        }}
      </ScrollyStage>
      {FUNDING_STEPS.map((s) => (
        <ScrollyStep key={s.id}>
          {s.title && (
            <TextOverlay variant={s.variant} title={s.title}>
              {s.body?.map((p, j) => <p key={j}>{p}</p>)}
            </TextOverlay>
          )}
        </ScrollyStep>
      ))}
    </ScrollySection>
  );
}
