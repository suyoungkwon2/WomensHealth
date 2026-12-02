"use client";

import { ScrollySection, ScrollyStep, TextOverlay } from "@/components";
import { AHA } from "./mental/copy";
import { InterviewCase } from "./mental/InterviewCase";
import { PtsdChart } from "./mental/PtsdChart";
import { Questionnaire } from "./mental/Questionnaire";
import styles from "./mental/mental.module.css";

/**
 * Part: Mental (Part 2 — Mental Health / PTSD). Owner edits ONLY this file
 * (plus files under src/parts/mental/).
 * Reading order: questionnaire scene (opening text card + "How do experiences become a score?"
 * card over the two people holding the big questionnaire) → interview scene →
 * avatar chart scene → closing (veil card with the title and main text only). Each scene is a pinned illustration
 * with a shared TextOverlay card scrolling over it.
 */
export function MentalPart() {
  return (
    <ScrollySection id="mental" part className={styles.root}>
      <Questionnaire />
      <InterviewCase />
      <PtsdChart />

      <ScrollyStep>
        <TextOverlay variant="veil" title={AHA.title}>
          <p>{AHA.body}</p>
        </TextOverlay>
      </ScrollyStep>
    </ScrollySection>
  );
}
