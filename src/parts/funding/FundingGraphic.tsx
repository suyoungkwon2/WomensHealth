"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { TextOverlay } from "@/components";
import { CoinChart, type CoinStage } from "./CoinChart";
import { DalyDiagram, type DalyStage } from "./DalyDiagram";
import { RatioChart, type RatioView } from "./RatioChart";
import { MAX_COINS } from "./data/coinLayout";
import { FUNDING_STEPS } from "./steps";
import styles from "./FundingGraphic.module.css";

const FIRST_CHART_STEP = FUNDING_STEPS.findIndex((s) => s.chart);
const LAST_STAGE = Math.max(...FUNDING_STEPS.map((s) => s.chart ?? 0)) as CoinStage;
/** The tall step whose scroll distance scrubs the coin animation. */
const SCRUB_STEP = FUNDING_STEPS.findIndex((s) => s.scrub);
/** The step whose scene fades in while the step before it scrolls away. */
/** Last step that shows the DALY diagram; after it the diagram keeps its final stage while it fades out. */
const LAST_DALY_STEP = FUNDING_STEPS.map((s) => s.scene).lastIndexOf("daly");
/** The text card that stays pinned in the stage while the DALY diagram is built up. */
const PINNED_CARD = FUNDING_STEPS.find((s) => s.pinned);
const FADE_COIN = FUNDING_STEPS.findIndex((s) => s.fadeIn && s.chart);
const FADE_RATIO = FUNDING_STEPS.findIndex((s) => s.fadeIn && s.scene === "ratio");
/** Last step that shows the coin chart; after it the chart must go away. */
const LAST_COIN_STEP = FUNDING_STEPS.map((s) => s.chart ?? 0).findLastIndex((c) => c > 0);
/** Last step that shows the ratio chart; after it the chart must go away. */
const LAST_RATIO_STEP = FUNDING_STEPS.map((s) => s.scene).lastIndexOf("ratio");
/** Up to this step the ratio chart explains the benchmark and draws no circles (also while it fades in). */
const LAST_EXPLAIN_STEP = FUNDING_STEPS.map((s) => s.explain !== undefined).lastIndexOf(true);
/** From this step on the ratio chart shows only the colored conditions. */
const FOCUS_FROM = FUNDING_STEPS.findIndex((s) => s.focus);
/** From this step on the ratio chart is zoomed in on Migraine and Endometriosis. */
const ZOOM_FROM = FUNDING_STEPS.findIndex((s) => s.zoom);

/**
 * Scroll progress (0 → 1) through the tall "scrub" step, written to the CSS variable --p.
 *
 * Team guide says to avoid scroll listeners and drive graphics with `step`. That fits animations that
 * play once per step; this graphic has to follow the reader's scroll position instead (it stops when
 * scrolling stops and rewinds when scrolling up). To keep it cheap there is no React state: one passive
 * listener, throttled with requestAnimationFrame, writes a single CSS variable, and all motion is
 * computed from it in CoinChart.module.css.
 */
function useScrubProgress(target: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const host = target.current;
    const section = document.getElementById("funding");
    const step = section?.querySelectorAll<HTMLElement>("[data-scrolly-step]")[SCRUB_STEP];
    if (!host || !step) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = step.getBoundingClientRect();
      const length = rect.height - window.innerHeight; // distance during which the stage is pinned
      let p = length > 0 ? -rect.top / length : 0;
      p = Math.min(1, Math.max(0, p));
      if (reduce.matches) p = p < 0.5 ? 0 : 1; // no in-between frames for reduced motion
      host.style.setProperty("--p", p.toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target]);
}

/**
 * Scroll-linked fade for the scene of the `fadeIn` step: writes --lead (0 → 1) on its element.
 * 0 while the previous step's text card is still in the lower half of the screen; it starts rising
 * once the card has gone more than half a screen up (card centre above mid-screen) and reaches 1
 * when the card is near the top. Same approach as useScrubProgress: no React state, one CSS variable.
 */
function useLeadIn(target: React.RefObject<HTMLElement | null>, fadeStep: number) {
  useEffect(() => {
    const host = target.current;
    const section = document.getElementById("funding");
    const prev = section?.querySelectorAll<HTMLElement>("[data-scrolly-step]")[fadeStep - 1];
    if (!host || !prev || fadeStep < 1) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = prev.getBoundingClientRect();
      const vh = window.innerHeight;
      const center = rect.top + rect.height / 2; // the card sits in the middle of its step
      const t = Math.min(1, Math.max(0, (vh * 0.5 - center) / (vh * 0.35)));
      host.style.setProperty("--lead", t.toFixed(3));
      // Build-up (chart 1's coins): starts late, when the 03-1 text (a white veil over the top of the
      // screen) has almost scrolled out (its centre 15% of a screen above the top), so the reader sees the
      // empty chart first and then watches the stacks grow. It runs for 0.9 screens of scrolling and is
      // done before the next chart step. --nf is how many coins are "done" in every stack (see
      // .coinItem in CoinChart.module.css).
      const nmax = Number(host.dataset.nmax);
      if (nmax) {
        const build = reduce.matches ? 1 : Math.min(1, Math.max(0, (-vh * 0.15 - center) / (vh * 0.9)));
        host.style.setProperty("--build", build.toFixed(3));
        host.style.setProperty("--nf", (build * (nmax + 1)).toFixed(3));
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, fadeStep]);
}

/**
 * Scroll-linked fade-out of a scene before the text card of the step after it arrives: writes --out
 * (1 → 0) on the element. It is 1 while that card is still below the screen, and 0 once its centre has
 * come up to 95% of the screen height, i.e. before it reaches the graphic. Rewinds when scrolling back.
 */
function useFadeOutBefore(target: React.RefObject<HTMLElement | null>, nextStep: number) {
  useEffect(() => {
    const host = target.current;
    const section = document.getElementById("funding");
    const next = section?.querySelectorAll<HTMLElement>("[data-scrolly-step]")[nextStep];
    if (!host || !next || nextStep < 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = next.getBoundingClientRect();
      const vh = window.innerHeight;
      const center = rect.top + rect.height / 2;
      const out = Math.min(1, Math.max(0, (center - vh * 0.95) / (vh * 0.25)));
      host.style.setProperty("--out", out.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, nextStep]);
}

/**
 * Pinned graphic for the Funding part.
 *  - Steps with `chart` 1–3 show the coin chart (it animates between stages).
 *  - `chart: 0` shows nothing, so a full-width text card has a clean backdrop.
 *  - Steps with a named `scene` show that graphic on the right half (the text card sits on the left).
 *  - Other steps without `chart` still show an empty placeholder slot until their graphic is built.
 * Every slot stays mounted and fades in/out with CSS, so transitions are smooth.
 */
export function FundingGraphic({ step }: { step: number }) {
  const chart = FUNDING_STEPS[step]?.chart;
  const scene = FUNDING_STEPS[step]?.scene;
  // When the chart is hidden, keep it in the stage it was last in so it fades out in place.
  const stage: CoinStage = chart ? chart : step < FIRST_CHART_STEP ? 1 : LAST_STAGE;

  const ratioView: RatioView = ZOOM_FROM >= 0 && step >= ZOOM_FROM ? "zoom" : FOCUS_FROM >= 0 && step >= FOCUS_FROM ? "focus" : "all";

  const dalyStage: DalyStage = FUNDING_STEPS[step]?.daly ?? (step > LAST_DALY_STEP ? 3 : 1);

  const chartScene = useRef<HTMLDivElement>(null);
  useScrubProgress(chartScene);
  const dalyOut = useRef<HTMLDivElement>(null);
  useFadeOutBefore(dalyOut, LAST_DALY_STEP + 1);
  const ratioScene = useRef<HTMLDivElement>(null);
  useLeadIn(ratioScene, FADE_RATIO);
  useLeadIn(chartScene, FADE_COIN);

  return (
    <div className={styles.root}>
      <div
        ref={chartScene}
        className={`${styles.scene} ${styles.leadIn}`}
        data-active={chart ? true : undefined}
        data-ended={step > LAST_COIN_STEP || undefined}
        data-nmax={MAX_COINS}
        style={{ ["--p" as string]: 0 } as CSSProperties}
      >
        <CoinChart stage={stage} visible gap={FUNDING_STEPS[step]?.annotate === "gap"} />
      </div>

      {/* Named scenes: one element each, shown while any step with that scene is active */}
      <div className={styles.scene} data-active={scene === "daly" || undefined} aria-hidden={scene !== "daly"}>
        {/* fades out (scroll-linked) before the next text card reaches it */}
        <div ref={dalyOut} className={styles.fadeOut}>
          {PINNED_CARD && (
            <div className={styles.pinnedCard}>
              <TextOverlay variant={PINNED_CARD.variant} title={PINNED_CARD.title} className={styles.cardFlush}>
                {PINNED_CARD.body?.map((p, j) => <p key={j}>{p}</p>)}
              </TextOverlay>
            </div>
          )}
          <div className={styles.dalyDiagram}>
            <DalyDiagram active={scene === "daly"} stage={dalyStage} />
          </div>
        </div>
      </div>
      <div
        ref={ratioScene}
        className={`${styles.scene} ${styles.leadIn}`}
        data-active={scene === "ratio" || undefined}
        data-ended={step > LAST_RATIO_STEP || undefined}
        aria-hidden={scene !== "ratio"}
      >
        <RatioChart active={scene === "ratio"} view={ratioView} explain={step <= LAST_EXPLAIN_STEP ? (FUNDING_STEPS[step]?.explain ?? 0) : null} />
      </div>

      {FUNDING_STEPS.map((s, i) =>
        s.scene ? null : s.chart === undefined ? (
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
