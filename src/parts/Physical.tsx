"use client";

import type { CSSProperties } from "react";
import { ScrollySection, ScrollyStage, ScrollyStep, TextOverlay } from "@/components";
import { STEPS } from "./physical/data";
import { PhysicalStage } from "./physical/PhysicalStage";
import styles from "./physical/physical.module.css";

/**
 * Part 1 — Physical. One scroll step per story page (see STEPS in physical/data.ts).
 * The stage reads the scroll position itself (physical/timeline.ts), so graphics and cards move together.
 * Owner edits ONLY this file and files under src/parts/physical/.
 */
export function PhysicalPart() {
  return (
    <ScrollySection id="physical" part>
      <ScrollyStage>
        <PhysicalStage />
      </ScrollyStage>
      {STEPS.map((s, i) => {
        const card = i === 0 ? `${styles.card} ${styles.introCard}` : s.layout === "left" ? styles.cardLeft : s.layout === "leftNarrow" ? styles.cardLeftNarrow : styles.card;
        return (
          <ScrollyStep key={i} className={styles.step}>
            {/* room to scroll through the animation, then one screen that holds the card */}
            <div className={styles.run} style={{ "--run": s.run } as CSSProperties}>
              <div className={s.layout ? `${styles.screen} ${styles.screenLeft}` : styles.screen}>
                <div className={card}>
                  <TextOverlay variant={s.variant} title={s.title}>
                    <p>{s.body}</p>
                  </TextOverlay>
                </div>
              </div>
            </div>
          </ScrollyStep>
        );
      })}
    </ScrollySection>
  );
}
