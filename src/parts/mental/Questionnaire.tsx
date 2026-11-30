"use client";

import type { CSSProperties } from "react";
import { FitBoard } from "./FitBoard";
import { QUESTIONNAIRE as Q, SCORE } from "./copy";
import { FEMALE_BUST, FEMALE_HAND_D, MALE_BUST, MALE_HAND_D } from "./avatarAssets";
import { PinnedScene, sceneTimeline } from "./PinnedScene";
import styles from "./mental.module.css";

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/**
 * Timeline. The text card passes over the stage first (1100px of scrolling, paper still
 * low and blank), then the original animation runs over 4195px:
 * raise → title → items → note → source → hold.
 */
const tl = sceneTimeline(1100, 4195);
const { at, span } = tl;
const T = {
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
      <rect x="1" y="1" width="18" height="18" rx="3" fill="var(--mh-paper)" stroke="var(--mh-ink)" strokeWidth="2" />
      <path
        d="M4.5 10.5L8.5 14.5L15.5 6"
        stroke="var(--mh-ink)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Questionnaire() {
  return (
    <PinnedScene
      title={SCORE.title}
      text={<p>{SCORE.body}</p>}
      runwayDvh={tl.runwayDvh}
    >
        <FitBoard width={1150} height={840}>
          {/* Everything is placed in Figma frame coordinates, shifted 20px down. */}
          <div style={{ position: "absolute", inset: 0, top: 20 }}>
            {/* Outer hands hang from the far sleeves. They belong to the bodies, so they stay put. */}
            <svg className={styles.abs} style={{ left: -6, top: 497 }} width="76" height="76" viewBox="0 0 76 76" aria-hidden>
              <path d={FEMALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth="3.22" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <svg className={styles.abs} style={{ left: 1072, top: 499 }} width="76" height="76" viewBox="0 0 76 76" aria-hidden>
              <path d={MALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth="3.22" strokeLinecap="round" strokeLinejoin="round" />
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
              <g fill="none" dangerouslySetInnerHTML={{ __html: FEMALE_BUST }} />
            </svg>
            <svg
              className={styles.abs}
              style={{ left: 758.18, top: 141.5 }}
              width="392"
              height="384"
              viewBox="0 0 392 384"
              aria-hidden
            >
              <g fill="none" dangerouslySetInnerHTML={{ __html: MALE_BUST }} />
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
                <path d={FEMALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth="3.22" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <svg className={styles.abs} style={{ left: 837.05, top: 412.05 }} width="76" height="76" viewBox="0 0 76 76" aria-hidden>
                <path d={MALE_HAND_D} fill="var(--paper)" stroke="var(--mh-ink)" strokeWidth="3.22" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </FitBoard>
    </PinnedScene>
  );
}
