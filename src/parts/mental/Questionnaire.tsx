"use client";

import type { CSSProperties } from "react";
import { SourceNote } from "@/components";
import { BovinCitation } from "./BovinCitation";
import { FitBoard } from "./FitBoard";
import { BUBBLE, INTRO, QUESTIONNAIRE as Q, SCORE } from "./copy";
import { FEMALE_BUST, FEMALE_HAND_D, MALE_BUST, MALE_HAND_D } from "./avatarAssets";
import { PinnedScene, sceneTimeline } from "./PinnedScene";
import { ThoughtBubble } from "./ThoughtBubble";
import { thinStrokes } from "./thinStrokes";
import styles from "./mental.module.css";

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/**
 * Line weight. The exported characters use ~3.2 units; scaling every line by K gives ~2.3px on
 * screen, the same as the interview scene (whose board is drawn ~1.2x larger, so it uses 2.0).
 */
const K = 0.74;
const FEMALE = thinStrokes(FEMALE_BUST, K);
const MALE = thinStrokes(MALE_BUST, K);

/**
 * Timeline (px of scrolling while the stage is pinned). Two floating cards pass over the stage:
 * the opening text first, then "How do experiences become a score?" (~2200px). The two
 * "Do I have PTSD?" bubbles fade in once the first card has left (~1000–1400px), well before
 * the paper rises. After the cards are gone the original animation runs over 4195px:
 * raise → title → items → note → source → hold.
 */
const tl = sceneTimeline(2200, 4195, 2);
const { at, span, px } = tl;
const T = {
  bubbles: { s: px(1000), d: px(400) },
  // the source line at the bottom comes in as the "How do experiences become a score?" card arrives
  cite: { s: px(650), d: px(250) },
  raise: { s: at(0.02), d: span(0.24) },
  title: { s: at(0.29), d: span(0.05) },
  subtitle: { s: at(0.31), d: span(0.05) },
  itemStart: at(0.36),
  itemGap: span(0.075),
  itemDur: span(0.06),
  note: { s: at(0.74), d: span(0.05) },
  source: { s: at(0.78), d: span(0.05) },
};

/** Top of each checklist row on the paper (Figma: 274, 314, 378, 418, 458 minus paper top 120). */
const ITEM_TOPS = [154, 194, 258, 298, 338];

function CheckBox() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="1" y="1" width="18" height="18" rx="3" fill="var(--mh-paper)" stroke="var(--mh-ink)" strokeWidth={2 * K} />
      <path
        d="M4.5 10.5L8.5 14.5L15.5 6"
        stroke="var(--mh-ink)"
        strokeWidth={2.5 * K}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Questionnaire() {
  return (
    <PinnedScene
      cards={[
        { title: INTRO.title, text: <p>{INTRO.body}</p> },
        { title: SCORE.title, text: <p>{SCORE.body}</p> },
      ]}
      runwayDvh={tl.runwayDvh}
    >
        <FitBoard width={1150} height={840}>
          {/* Everything is placed in Figma frame coordinates, shifted 20px down. */}
          <div style={{ position: "absolute", inset: 0, top: 20 }}>
            {/* Outer hands hang from the far sleeves. They belong to the bodies, so they stay put. */}
            <svg className={styles.abs} style={{ left: -6, top: 497 }} width="76" height="76" viewBox="0 0 76 76" aria-hidden>
              <path d={FEMALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth={3.22 * K} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <svg className={styles.abs} style={{ left: 1072, top: 499 }} width="76" height="76" viewBox="0 0 76 76" aria-hidden>
              <path d={MALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth={3.22 * K} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {/* Characters stay put; only the paper (with the hands) rises. */}
            <svg
              className={styles.abs}
              style={{ left: -11.82, top: 130 }}
              width="391"
              height="396"
              viewBox="0 0 391 396"
              aria-hidden
            >
              <g fill="none" dangerouslySetInnerHTML={{ __html: FEMALE }} />
            </svg>
            <svg
              className={styles.abs}
              style={{ left: 758.18, top: 141.5 }}
              width="392"
              height="384"
              viewBox="0 0 392 384"
              aria-hidden
            >
              <g fill="none" dangerouslySetInnerHTML={{ __html: MALE }} />
            </svg>

            {/* Both people wonder the same thing: a cloud above each head, with a trail of three small
                circles (small near the head, bigger toward the cloud). Clear of faces, hair and the paper. */}
            <svg className={styles.abs} style={{ left: 0, top: 0, overflow: "visible" }} width="1150" height="560" aria-hidden>
              <ThoughtBubble
                cx={140}
                cy={66}
                scale={1.22}
                trail={[[133, 160, 4.5], [135, 146, 7], [137, 128, 10]]}
                text={BUBBLE}
                strokeWidth={3.22 * K}
                timing={T.bubbles}
              />
              <ThoughtBubble
                cx={1012}
                cy={66}
                scale={1.22}
                trail={[[999, 160, 4.5], [1000, 146, 7], [1002, 128, 10]]}
                text={BUBBLE}
                strokeWidth={3.22 * K}
                timing={T.bubbles}
              />
            </svg>

            <div className={styles.lift} style={vars({ "--s": T.raise.s, "--d": T.raise.d })}>
              <div
                className={`${styles.sheet} ${styles.sheetBack}`}
                style={{ left: 287, top: 134, transform: "rotate(1.8deg)" }}
              />
              <div
                className={`${styles.sheet} ${styles.sheetBack}`}
                style={{ left: 267, top: 140, transform: "rotate(-1.2deg)" }}
              />
              <div className={`${styles.sheet} ${styles.sheetMain}`} />

              <div className={styles.paperText}>
                <h3 className={`${styles.qTitle} ${styles.rv}`} style={vars({ "--s": T.title.s, "--d": T.title.d })}>
                  {Q.title}
                </h3>
                <p className={`${styles.qSubtitle} ${styles.rv}`} style={vars({ "--s": T.subtitle.s, "--d": T.subtitle.d })}>
                  {Q.subtitle}
                </p>
                {Q.items.map((text, i) => (
                  <div
                    key={text}
                    className={`${styles.qItem} ${styles.rv}`}
                    style={{
                      top: ITEM_TOPS[i],
                      ...vars({ "--s": T.itemStart + i * T.itemGap, "--d": T.itemDur }),
                    }}
                  >
                    <CheckBox />
                    <span>{text}</span>
                  </div>
                ))}
                <div className={`${styles.qRule} ${styles.rv}`} style={vars({ "--s": T.note.s, "--d": T.note.d })} />
                <p className={`${styles.qNote} ${styles.rv}`} style={vars({ "--s": T.note.s, "--d": T.note.d })}>
                  {Q.note}
                </p>
                <p className={`${styles.qSource} ${styles.rv}`} style={vars({ "--s": T.source.s, "--d": T.source.d })}>
                  {Q.source}
                </p>
              </div>

              {/* Hands grip the paper's left and right edges and ride with it. */}
              <svg className={styles.abs} style={{ left: 237.05, top: 412.05 }} width="76" height="76" viewBox="0 0 76 76" aria-hidden>
                <path d={FEMALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth={3.22 * K} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <svg className={styles.abs} style={{ left: 837.05, top: 412.05 }} width="76" height="76" viewBox="0 0 76 76" aria-hidden>
                <path d={MALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth={3.22 * K} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </FitBoard>
        <div className={styles.cite} style={vars({ "--s": T.cite.s, "--d": T.cite.d })}>
          <SourceNote>
            <BovinCitation />
          </SourceNote>
        </div>
    </PinnedScene>
  );
}
