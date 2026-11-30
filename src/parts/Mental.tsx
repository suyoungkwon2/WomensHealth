"use client";

import { ScrollySection, ScrollyStep, TextOverlay } from "@/components";
import { AHA, INTRO } from "./mental/copy";
import { InterviewCase } from "./mental/InterviewCase";
import { PtsdChart } from "./mental/PtsdChart";
import { Questionnaire } from "./mental/Questionnaire";
import styles from "./mental/mental.module.css";

/**
 * Part: Mental (Part 2 — Mental Health / PTSD). Owner edits ONLY this file
 * (plus files under src/parts/mental/).
 * Reading order: intro (veil card) → questionnaire scene → interview scene →
 * avatar chart scene → closing (veil card). Each scene is a pinned illustration
 * with a shared TextOverlay card scrolling over it.
 */
export function MentalPart() {
  return (
    <ScrollySection id="mental" part className={styles.root}>
      <ScrollyStep>
        <TextOverlay variant="veil" title={INTRO.title}>
          <p>{INTRO.body}</p>
        </TextOverlay>
      </ScrollyStep>

      <Questionnaire />
      <InterviewCase />
      <PtsdChart />

      <ScrollyStep>
        <TextOverlay variant="veil" title={AHA.title}>
          <p>{AHA.body}</p>
          <div className={styles.overlayNote}>
            <p className="t-caption">{AHA.note}</p>
          </div>
          <p className={`t-h2 ${styles.closing}`}>{AHA.question}</p>
        </TextOverlay>
      </ScrollyStep>
    </ScrollySection>
  );
}
