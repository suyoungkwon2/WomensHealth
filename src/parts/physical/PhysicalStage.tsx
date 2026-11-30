"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SourceNote } from "@/components";
import { Character, CHARACTER_CHEST, CHARACTER_FEET } from "./Character";
import { CutoffBurst } from "./CutoffBurst";
import { DISEASE_BURDEN_SHARE_WOMEN, IDENTIFIED, STEPS, THRESHOLD, TRIAL_SHARES, TROPONIN } from "./data";
import { Actor, blend, CHART_TAG, ChartTag, Door, Heart, LabCard, MEN, NameTag, TAG, StickerTube, SW, WOMEN } from "./shapes";
import { clamp01, lerp, span, stepAt, track, useTimeline } from "./timeline";
import styles from "./physical.module.css";

/**
 * The graphic fills the whole stage as a background; the text card (TextOverlay)
 * scrolls up over its lower part. Everything is drawn in a 1600 × 900 box, centered on x = 800.
 * Keep the important parts above y ≈ 480 so the card does not hide them; parts below
 * (legs, floor, bar bases) may sit behind the translucent card.
 *
 * Every position and opacity is computed from the scroll timeline `g` (see timeline.ts):
 * `span(g, step, from, to)` is one animation, `track(g, base, keys)` a property over the whole story.
 */
const sans = { fontFamily: "var(--font-sans)" } as const;
const CX = 800;
const CHAR_SCALE = 0.38;
const FLOOR_Y = 740;
const CARD_Y = 60;

/** Names for the scroll steps (same order as STEPS in data.ts). */
const S = {
  ARRIVE: 0, //  man and woman arrive, blood tubes
  TUBE: 1, //    tubes zoom in, sticker bar graphs draw the troponin level
  CUTOFF: 2, //  the 40 ng/L line: man above, woman below
  DOORS: 3, //   doors appear; man → treatment, woman → exit, both disappear
  OUTCOME: 4, // split screen: recovered / did not recover
  WHY: 5, //     keep the outcome scene (man recovered / woman not) while the question appears
  METERS: 6, //  what is troponin + one threshold
  GRID_GRAY: 7, // 100 participants
  GRID_COLOR: 8, // 20 women : 80 men
  TREND: 9, //   eight periods
  RECAP: 10, //  does one number fit everyone? (the cutoff scene again, zoomed in on the 40 line)
  ADJUST: 11, // before / after sex-specific thresholds
  REWIND: 12, // rewind: she is caught and treated
} as const;

const RUNS = STEPS.map((s) => s.run);

// Man always on the left, woman always on the right. Treatment room = left door, exit = right door.
const MAN_START = 560;
const WOMAN_START = 1040;
const OUTCOME_X = { man: 520, woman: 1180 };
const DOOR_LEFT = 170;
const DOOR_RIGHT = 1430;

// Step 11: the black “burst” out of the zoomed cutoff takes the first part of the step.
const BURST_END = 0.72;
const SCENE_SWAP = 0.25; // the stage changes scene here, while the screen is fully black

// Blood tubes: small beside the characters on step 0, enlarged on steps 1–2 and 10.
const TUBE_BIG = { scale: 3, y: 100, manX: 560, womanX: 1040 };
const CUTOFF_LINE_Y = TUBE_BIG.y + (110 - 40 * ((110 - 54) / 60)) * TUBE_BIG.scale; // where 40 ng/L sits on the sticker bars
// Step 10 zoom: the camera moves in on the 40 ng/L line and brings it to `y`.
// Phones zoom less (both tubes stay in view) and have more room above the card, so the line sits lower.
const ZOOM = { wide: { k: 2.2, y: 250 }, narrow: { k: 1.7, y: 560 } };

// Step 6 graphic: vessel path from the heart down into the tube cap, and the tube on the right.
const VESSEL = "M 960 250 H 1260 Q 1290 250 1290 280 V 335";
const TUBE6 = { x: 1290, y: 330, k: 2.6, barTop: 0, barBottom: 0, cutY: 0 };
TUBE6.barTop = TUBE6.y + 54 * TUBE6.k; // sticker bar track top (60 ng/L)
TUBE6.barBottom = TUBE6.y + 110 * TUBE6.k; // bottom (0 ng/L)
TUBE6.cutY = TUBE6.y + (110 - 40 * ((110 - 54) / 60)) * TUBE6.k; // 40 ng/L

// 100 name tags on a flat grid with a small gap between them, drawn big across the stage.
// The text card covers the middle of the screen, so the bottom two rows (women) stay below it.
const PITCH = { x: 88, y: 66 };
const GRID_K = 0.9;
const GRID_Y = 205;
const GRID_W = (9 * PITCH.x + TAG.w) * GRID_K;

// Trend chart (step 9): each bar is 20 name tags, 2 wide and 10 tall (1 tag = 5%): women at the bottom, men on top.
// Bar positions follow the Figma frame “09 Trial share over time”; tag shape and spacing follow Figma node
// 341:20682 (72 × 54 tags on a 78 × 59 pitch), scaled so that 10 rows are 400 units tall.
const BAR_ROW = 40;
const BAR_S = BAR_ROW / 59;
const BARS = { x0: 243, step: 130, base: 667, k: (BAR_S * CHART_TAG.w) / TAG.w, col: 78 * BAR_S, row: BAR_ROW };
const BAR_W = BARS.col + BARS.k * TAG.w;
const BAR_GAP = BARS.row - BARS.k * TAG.h;
/** Space between the 0% line and the bottom tags. */
const BAR_FOOT = 3;
const BAR_TAGS = TRIAL_SHARES.map((d) => Math.round(d.value / 5)); // women tags per bar (nearest 5%)
const PCT_PX = (BARS.row * 10) / 100; // 10 rows = 100%
/** Height of a percentage line. Above 0% the lines sit a little higher, in the middle of the gaps between tags. */
const pctY = (v: number) => (v === 0 ? BARS.base : BARS.base - (BAR_FOOT - BAR_GAP / 2) - v * PCT_PX);
/** Phones: the chart is squeezed horizontally toward the center so it fits the cropped view. */
const narrowX = (x: number, narrow: boolean) => (narrow ? CX + (x - CX) * 0.88 : x);
/** A bar tag’s x: on phones the whole bar moves, so the gap between its two columns stays. */
const tagX = (x: number, b: number, narrow: boolean) => {
  const mid = BARS.x0 + b * BARS.step + BAR_W / 2;
  return narrowX(mid, narrow) + (x - mid);
};

/**
 * All name tags with their grid place and (for step 9) their bar place. The two left columns of the grid
 * (4 women at the bottom, 16 men above) become the first bar; the other 80 grid tags fade out.
 */
const PLACED_TAGS = (() => {
  const GX = CX - GRID_W / 2;
  const barPos = (b: number, j: number) => ({
    x: BARS.x0 + b * BARS.step + (j % 2) * BARS.col,
    y: BARS.base - Math.floor(j / 2) * BARS.row - TAG.h * BARS.k - BAR_FOOT,
    k: BARS.k,
  });
  type Pos = { x: number; y: number; k: number };
  const list: { key: string; i: number; extra: boolean; women: boolean; keep: boolean; grid: Pos; bar: Pos; b: number; row: number }[] = [];
  for (let i = 0; i < 100; i++) {
    const keep = i % 10 < 2;
    const j = (9 - Math.floor(i / 10)) * 2 + (i % 10); // bottom grid row → bottom of the bar
    const grid = { x: GX + (i % 10) * PITCH.x * GRID_K, y: GRID_Y + (Math.floor(i / 10) * PITCH.y + 10) * GRID_K, k: GRID_K };
    list.push({ key: `g${i}`, i, extra: false, women: i >= 80, keep, grid, bar: keep ? barPos(0, j) : grid, b: 0, row: Math.floor(j / 2) });
  }
  for (let b = 1; b < BAR_TAGS.length; b++) {
    for (let j = 0; j < 20; j++) {
      const p = barPos(b, j);
      list.push({ key: `b${b}-${j}`, i: -1, extra: true, women: j < BAR_TAGS[b], keep: true, grid: p, bar: p, b, row: Math.floor(j / 2) });
    }
  }
  return list;
})();

/** When (within step 9) the bar for period `b` > 0 starts to drop in. */
const barStart = (b: number) => 0.46 + (b - 1) * 0.062;

/** Live result of a CSS media query (false on the server). */
function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Screen pixels per drawing unit (the svg scales to fit its box). */
function useUnitPx(ref: React.RefObject<SVGSVGElement | null>, vbW: number, vbH: number) {
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setK(Math.min(width / vbW, height / vbH));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, vbW, vbH]);
  return k;
}

/** Deterministic pseudo-random number in [0, 1) for tag i and channel k. */
const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/**
 * Where each name tag waits before it flies in. Every tag starts straight "outside" its own place
 * (on the ray from the grid center through it), so tags arrive from all sides but their paths hardly cross.
 * Outer tags leave first, inner ones follow; only a little spin and jitter.
 */
const TAG_SCATTER = (() => {
  const cx = (9 * PITCH.x + TAG.w) / 2;
  const cy = (9 * PITCH.y + TAG.h) / 2;
  const rMax = Math.hypot(cx, cy);
  return Array.from({ length: 100 }, (_, i) => {
    const vx = (i % 10) * PITCH.x + TAG.w / 2 - cx;
    const vy = Math.floor(i / 10) * PITCH.y + TAG.h / 2 - cy;
    const r = Math.hypot(vx, vy) || 1;
    const dist = 1300 + rnd(i, 2) * 250;
    return {
      dx: (vx / r) * dist,
      dy: (vy / r) * dist,
      rot: (rnd(i, 3) - 0.5) * 70,
      delay: (1 - r / rMax) * 0.6 + rnd(i, 4) * 0.12,
    };
  });
})();

export function PhysicalStage() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const narrow = useMedia("(max-width: 700px)");
  const g = useTimeline("physical", RUNS, reduced);
  const step = stepAt(g, STEPS.length);
  /** One animation: 0 → 1 between `from` and `to` of `s`’s scroll. */
  const at = (s: number, from: number, to: number) => span(g, s, from, to);

  const pillRef = useRef<SVGRectElement>(null);
  const pillTextRef = useRef<SVGTextElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const unitPx = useUnitPx(svgRef, narrow ? 1140 : 1600, 900);

  const burstProgress = (g - S.ADJUST) / BURST_END;
  const burst = !reduced && burstProgress > 0 && burstProgress < 1;
  /** The cutoff scene stays until the burst has covered the screen. */
  const gone = [S.ADJUST, SCENE_SWAP, SCENE_SWAP + 0.001, 0] as const;
  const source = STEPS[step === S.ADJUST && g < S.ADJUST + SCENE_SWAP ? S.RECAP : step]?.source;

  /* ---------- characters, floor, doors ---------- */
  const erText = track(g, 0, [[S.ARRIVE, 0.5, 0.75, 1], [S.TUBE, 0, 0.15, 0]]);
  const floor = track(g, 1, [[S.TUBE, 0, 0.15, 0], [S.DOORS, 0.05, 0.25, 1], [S.METERS, 0, 0.12, 0], [S.REWIND, 0.1, 0.3, 1]]);
  const doors = track(g, 0, [[S.DOORS, 0.05, 0.25, 1], [S.OUTCOME, 0, 0.15, 0], [S.REWIND, 0.1, 0.3, 1]]);
  const split = track(g, 0, [[S.OUTCOME, 0.08, 0.22, 1], [S.METERS, 0, 0.12, 0]]);
  // Intro: they rise from below the screen. Doors: show up, walk into their doors and disappear.
  const man = {
    x: track(g, MAN_START, [[S.DOORS, 0.45, 0.85, DOOR_LEFT], [S.OUTCOME, 0, 0.05, OUTCOME_X.man], [S.METERS, 0.2, 0.25, MAN_START], [S.REWIND, 0.35, 0.7, 480]]),
    y: FLOOR_Y + 700 * (1 - at(S.ARRIVE, 0, 0.5)),
    opacity: track(g, 1, [[S.TUBE, 0, 0.15, 0], [S.DOORS, 0.1, 0.3, 1], [S.DOORS, 0.75, 0.9, 0], [S.OUTCOME, 0.15, 0.35, 1], [S.METERS, 0, 0.12, 0], [S.REWIND, 0.15, 0.3, 1]]),
  };
  const woman = {
    x: track(g, WOMAN_START, [[S.DOORS, 0.45, 0.85, DOOR_RIGHT], [S.OUTCOME, 0, 0.05, OUTCOME_X.woman], [S.METERS, 0.2, 0.25, WOMAN_START], [S.REWIND, 0.35, 0.7, 800]]),
    y: FLOOR_Y + 700 * (1 - at(S.ARRIVE, 0.08, 0.58)),
    opacity: track(g, 1, [[S.TUBE, 0, 0.15, 0], [S.DOORS, 0.1, 0.3, 1], [S.DOORS, 0.75, 0.9, 0], [S.OUTCOME, 0.35, 0.5, 0.35], [S.METERS, 0, 0.12, 0], [S.REWIND, 0.15, 0.3, 1]]),
    gray: track(g, 0, [[S.OUTCOME, 0.1, 0.15, 1], [S.METERS, 0.2, 0.25, 0]]),
  };
  const tear = track(g, 0, [[S.DOORS, 0.25, 0.35, 1], [S.METERS, 0.2, 0.25, 0]]);
  const smile = track(g, 0, [[S.OUTCOME, 0.05, 0.1, 1], [S.METERS, 0.2, 0.25, 0]]);
  const chestPain = track(g, 0, [[S.ARRIVE, 0.55, 0.75, 1], [S.TUBE, 0, 0.1, 0]]);
  const cloth = at(S.OUTCOME, 0.55, 0.9); // rises from her feet
  const clothBottom = FLOOR_Y + 8;
  const labCards = at(S.REWIND, 0.65, 0.85);

  /* ---------- blood tubes and the cutoff ---------- */
  const big = at(S.TUBE, 0.05, 0.4); // small beside the characters → enlarged
  const tubes = track(g, 0, [[S.ARRIVE, 0.5, 0.75, 1], [S.DOORS, 0, 0.18, 0], [S.RECAP, 0.15, 0.35, 1], gone]);
  const tube = (smallX: number, bigX: number) => ({
    x: lerp(smallX + 215, bigX, big),
    y: lerp(420, TUBE_BIG.y, big),
    scale: lerp(0.55, TUBE_BIG.scale, big),
    opacity: tubes,
  });
  const sticker = { content: at(S.TUBE, 0.3, 0.45), grow: at(S.TUBE, 0.45, 0.75), strokePx: SW * unitPx };
  const cutoff = track(g, 0, [[S.CUTOFF, 0.05, 0.3, 1], [S.DOORS, 0, 0.18, 0], [S.RECAP, 0.15, 0.35, 1], gone]);
  const meaning = track(g, 0, [[S.CUTOFF, 0.35, 0.55, 1], [S.DOORS, 0, 0.18, 0]]);
  const badges = track(g, 0, [[S.CUTOFF, 0.6, 0.8, 1], [S.DOORS, 0, 0.18, 0]]);
  // Recap: zoom in on the line, then thicken it and turn its label black.
  const zoomTo = ZOOM[narrow ? "narrow" : "wide"];
  const zoom = at(S.RECAP, 0.4, 0.85);
  const zoomK = lerp(1, zoomTo.k, zoom);
  const zoomY = lerp(CUTOFF_LINE_Y, zoomTo.y, zoom);
  const focus = at(S.RECAP, 0.55, 0.8);

  /* ---------- troponin explainer ---------- */
  const explainer = 1 - at(S.GRID_GRAY, 0, 0.15);
  const heartIn = at(S.METERS, 0.08, 0.18);
  const crack = at(S.METERS, 0.18, 0.28);
  const shake = clamp01((g - S.METERS - 0.28) / 0.1);
  const shakeX = Math.sin(shake * Math.PI * 5) * 4 * (1 - shake);
  const vessel = at(S.METERS, 0.32, 0.42);
  const flow = at(S.METERS, 0.44, 0.5);
  const testTube = at(S.METERS, 0.45, 0.55);
  const arrow = at(S.METERS, 0.72, 0.82);
  const sameLine = at(S.METERS, 0.84, 0.94);

  /* ---------- participants ---------- */
  const tagLayer = track(g, 0, [[S.GRID_GRAY, 0, 0.05, 1], [S.RECAP, 0, 0.2, 0]]);
  const colored = at(S.GRID_COLOR, 0.35, 0.65);
  const restyled = at(S.TREND, 0.36, 0.46); // bar 1: grid tags turn into chart tags
  const grayCaption = track(g, 0, [[S.GRID_GRAY, 0.6, 0.75, 1], [S.GRID_COLOR, 0, 0.2, 0]]);
  const colorCaption = track(g, 0, [[S.GRID_COLOR, 0.6, 0.75, 1], [S.TREND, 0, 0.1, 0]]);

  return (
    <>
      <svg
        ref={svgRef}
        className={styles.svg}
        viewBox={narrow ? "230 0 1140 900" : "0 0 1600 900"}
        preserveAspectRatio={narrow ? "xMidYMin meet" : "xMidYMid meet"}
        role="img"
        aria-label="Illustration for the Physical part of the story"
      >
        {/* ---------- scene 1: the emergency room ---------- */}
        <g opacity={erText}>
          <text x={CX} y={140} fontSize={28} letterSpacing={9} textAnchor="middle" fill="var(--text-soft)" style={sans}>
            EMERGENCY ROOM
          </text>
        </g>

        <line x1={100} x2={1500} y1={FLOOR_Y} y2={FLOOR_Y} stroke="var(--ink)" strokeWidth={SW} opacity={floor} />

        {/* doors (steps 4 and 13): treatment room has a hospital cross */}
        <g opacity={doors}>
          <Door x={DOOR_LEFT} floorY={FLOOR_Y} label="TREATMENT" hospital />
          <Door x={DOOR_RIGHT} floorY={FLOOR_Y} label="EXIT" active={step < S.ADJUST} />
        </g>

        {/* split screen: recovered vs. did not recover */}
        <g opacity={split}>
          <line x1={CX} x2={CX} y1={100} y2={FLOOR_Y} stroke="var(--gray-400)" strokeWidth={1.5} strokeDasharray="6 6" />
          <text x={520} y={130} fontSize={17} letterSpacing={2.5} textAnchor="middle" fill="var(--text-soft)" style={sans}>
            RECOVERED
          </text>
          <text x={1180} y={130} fontSize={17} letterSpacing={2.5} textAnchor="middle" fill="var(--text-soft)" style={sans}>
            DID NOT RECOVER
          </text>
        </g>

        {/* characters */}
        <Actor x={woman.x} y={woman.y} scale={CHAR_SCALE} opacity={woman.opacity} grayscale={woman.gray}>
          <g transform={`translate(${-CHARACTER_FEET.x} ${-CHARACTER_FEET.y})`}>
            <Character who="female" tear={tear} />
            <ChestPain amount={chestPain} />
          </g>
        </Actor>
        {/* a plain white cloth rises from her feet and covers her up to the head */}
        <g
          transform={`translate(0 ${clothBottom}) scale(1 ${cloth}) translate(0 ${-clothBottom})`}
          opacity={cloth > 0 ? 1 - at(S.METERS, 0, 0.12) : 0}
        >
          <rect x={OUTCOME_X.woman - 172} y={222} width={344} height={clothBottom - 222} rx={6} fill="#fff" stroke="var(--ink)" strokeWidth={SW} />
          <g stroke="var(--gray-200)" strokeWidth={3} strokeLinecap="round">
            <line x1={OUTCOME_X.woman - 70} x2={OUTCOME_X.woman - 76} y1={250} y2={720} />
            <line x1={OUTCOME_X.woman + 60} x2={OUTCOME_X.woman + 68} y1={250} y2={720} />
          </g>
        </g>
        <Actor x={man.x} y={man.y} scale={CHAR_SCALE} opacity={man.opacity}>
          <g transform={`translate(${-CHARACTER_FEET.x} ${-CHARACTER_FEET.y})`}>
            <Character who="male" smile={smile} />
            <ChestPain amount={chestPain} />
          </g>
        </Actor>

        {/* ---------- steps 1–2, 10: blood tubes with troponin stickers and the 40 ng/L cutoff ---------- */}
        <g transform={`translate(${CX} ${zoomY}) scale(${zoomK}) translate(${-CX} ${-CUTOFF_LINE_Y})`}>
          {/* the tubes step back while the line is in focus */}
          <g opacity={1 - 0.6 * focus}>
            <Actor {...tube(MAN_START, TUBE_BIG.manX)}>
              <StickerTube value={TROPONIN.man} color={MEN} {...sticker} />
            </Actor>
            <Actor {...tube(WOMAN_START, TUBE_BIG.womanX)}>
              <StickerTube value={TROPONIN.woman} color={WOMEN} bloodTop={32.33} {...sticker} />
            </Actor>
          </g>
          {/* the 40 ng/L cutoff across both stickers; thicker line and solid label when zoomed in */}
          <g opacity={cutoff}>
            <line x1={330} x2={1270} y1={CUTOFF_LINE_Y} y2={CUTOFF_LINE_Y} stroke="var(--ink)" strokeDasharray="10 6" strokeWidth={lerp(SW, SW * 2, focus)} />
            <rect ref={pillRef} x={CX - 78} y={CUTOFF_LINE_Y - 16} width={156} height={32} rx={16} stroke="var(--ink)" strokeWidth={SW} style={{ fill: blend("var(--paper)", "var(--ink)", focus) }} />
            <text ref={pillTextRef} x={CX} y={CUTOFF_LINE_Y + 6} fontSize={17} fontWeight={700} textAnchor="middle" style={{ ...sans, fill: blend("var(--ink)", "var(--paper)", focus), visibility: burst ? "hidden" : undefined }}>
              {THRESHOLD.single} ng/L cutoff
            </text>
          </g>
          {/* what the line means: above it = heart attack, below it = not */}
          <g opacity={meaning}>
            <g transform={`translate(${CX - 92} ${CUTOFF_LINE_Y - 56})`} style={{ color: "#c4161c" }}>
              <Heart size={26} />
            </g>
            <text x={CX - 70} y={CUTOFF_LINE_Y - 47} fontSize={20} fontWeight={700} letterSpacing={1} fill="#c4161c" style={sans}>
              HEART ATTACK
            </text>
            <text x={CX} y={CUTOFF_LINE_Y + 52} fontSize={20} fontWeight={700} letterSpacing={1} textAnchor="middle" fill="var(--text-soft)" style={sans}>
              NO HEART ATTACK
            </text>
          </g>
          <g opacity={badges}>
            <Badge x={TUBE_BIG.manX} y={70} text="ABOVE 40 · HIGH RISK" solid width={200} />
            <Badge x={TUBE_BIG.womanX} y={70} text="BELOW 40" width={200} />
          </g>
        </g>

        {/* lab cards over the characters (rewind scene) */}
        <Actor x={woman.x} y={CARD_Y} opacity={labCards}>
          <LabCard value={TROPONIN.woman} badge={{ text: `FLAGGED · ABOVE ${THRESHOLD.women}`, solid: true }} />
        </Actor>
        <Actor x={man.x} y={CARD_Y} opacity={labCards}>
          <LabCard value={TROPONIN.man} badge={{ text: `FLAGGED · ABOVE ${THRESHOLD.men}`, solid: true }} />
        </Actor>

        {/* ---------- step 6: heart → vessel → test tube, with the 40 ng/L cutoff (graphic on the right) ---------- */}
        <g transform={`translate(${narrow ? -440 : 0} 0)`} opacity={explainer} display={heartIn > 0 && explainer > 0 ? undefined : "none"}>
          {/* vessel from the heart into the tube */}
          <g opacity={vessel}>
            <path d={VESSEL} fill="none" stroke="var(--ink)" strokeWidth={38} strokeLinejoin="round" />
            <path d={VESSEL} fill="none" stroke="#f7d9d9" strokeWidth={34} strokeLinejoin="round" />
          </g>
          {/* cracked heart leaking troponin */}
          <g opacity={heartIn}>
            <g transform={`translate(${shakeX} 0)`}>
              <g transform="translate(1010 250)">
                <Heart size={190} fill="#c4161c" />
                <path
                  d="M-5 -65 L14 -30 L-9 -4 L12 26"
                  pathLength={100}
                  strokeDasharray={100}
                  strokeDashoffset={100 * (1 - crack)}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth={SW}
                  strokeLinejoin="round"
                />
              </g>
            </g>
            <text x={1010} y={385} fontSize={16} textAnchor="middle" fill="var(--text-soft)" style={sans}>
              troponin leaks into the blood
            </text>
          </g>
          {/* troponin particles flowing through the vessel */}
          <g opacity={flow}>
            {[0, 0.8, 1.6, 2.4].map((d) => (
              <circle key={d} r={6} fill="var(--ink)" className={styles.flow} style={{ animationDelay: `${-d}s` }} />
            ))}
          </g>
          {/* the blood test tube with its sticker (neutral level, no patient value) */}
          <g opacity={testTube}>
            <g transform={`translate(${TUBE6.x} ${TUBE6.y}) scale(${TUBE6.k})`}>
              <StickerTube value={50} color="var(--gray-600)" content={at(S.METERS, 0.55, 0.65)} grow={at(S.METERS, 0.58, 0.72)} strokePx={SW * unitPx} hideValue />
            </g>
            <text x={TUBE6.x} y={TUBE6.y + 148 * TUBE6.k + 30} fontSize={16} textAnchor="middle" fill="var(--text-soft)" style={sans}>
              blood test
            </text>
          </g>
          {/* higher = more damage */}
          <g opacity={arrow}>
            <line x1={1385} x2={1385} y1={TUBE6.barBottom} y2={TUBE6.barTop + 8} stroke="var(--ink)" strokeWidth={SW} />
            <path d={`M1385 ${TUBE6.barTop - 4} l-9 16 h18 z`} fill="var(--ink)" />
            <text x={1405} y={TUBE6.barTop + 50} fontSize={18} fill="var(--ink)" style={sans}>
              higher =
            </text>
            <text x={1405} y={TUBE6.barTop + 74} fontSize={18} fontWeight={700} fill="var(--ink)" style={sans}>
              more damage
            </text>
          </g>
          {/* one cutoff for everyone */}
          <g opacity={sameLine}>
            <line x1={1130} x2={1365} y1={TUBE6.cutY} y2={TUBE6.cutY} stroke="var(--ink)" strokeWidth={SW} strokeDasharray="10 6" />
            <rect x={1130 - 78} y={TUBE6.cutY - 16} width={156} height={32} rx={16} fill="#fff" stroke="var(--ink)" strokeWidth={SW} />
            <text x={1130} y={TUBE6.cutY + 6} fontSize={17} fontWeight={700} textAnchor="middle" fill="var(--ink)" style={sans}>
              {THRESHOLD.single} ng/L cutoff
            </text>
            <text x={1130} y={TUBE6.cutY + 40} fontSize={16} textAnchor="middle" fill="var(--text-soft)" style={sans}>
              the same line for everyone
            </text>
          </g>
        </g>

        {/* ---------- steps 7–9: the 100 participants ---------- */}
        {tagLayer > 0 && (
          <g opacity={tagLayer}>
            {PLACED_TAGS.map((t) => {
              const group = t.women ? WOMEN : MEN;
              if (t.extra) {
                // bars 2–8 drop into place, one after the other, bottom rows first
                const from = barStart(t.b) + t.row * 0.007;
                const v = at(S.TREND, from, from + 0.08);
                if (v <= 0) return null;
                return (
                  <g key={t.key} transform={`translate(${tagX(t.bar.x, t.b, narrow)} ${t.bar.y - 70 * (1 - v)}) scale(${t.bar.k})`} opacity={v}>
                    <ChartTag fill={group} />
                  </g>
                );
              }
              // fly in from outside the grid (step 7), …
              const scatter = TAG_SCATTER[t.i];
              const start = 0.1 + (scatter.delay / 0.72) * 0.35;
              const away = (1 - clamp01((g - S.GRID_GRAY - start) / 0.45)) ** 3;
              // …then the two left columns move into bar 1 while the others fade out (step 9)
              const from = 0.08 + (t.row / 9) * 0.12;
              const move = t.keep ? at(S.TREND, from, from + 0.18) : 0;
              const opacity = t.keep ? 1 : 1 - at(S.TREND, 0, 0.12);
              if (opacity <= 0) return null;
              const x = lerp(t.grid.x, tagX(t.bar.x, t.b, narrow), move);
              const y = lerp(t.grid.y, t.bar.y, move);
              return (
                <g key={t.key} transform={`translate(${x} ${y}) scale(${lerp(t.grid.k, t.bar.k, move)})`} opacity={opacity}>
                  <g transform={away > 0 ? `translate(${scatter.dx * away} ${scatter.dy * away}) rotate(${scatter.rot * away} ${TAG.w / 2} ${TAG.h / 2})` : undefined}>
                    <NameTag fill={blend("var(--gray-400)", group, Math.round(colored * 50) / 50)} chart={t.keep ? Math.round(restyled * 50) / 50 : 0} />
                  </g>
                </g>
              );
            })}
          </g>
        )}
        {/* captions above the grid (the text card covers the middle of the screen) */}
        <g opacity={grayCaption}>
          <text x={CX} y={118} fontSize={22} fontWeight={700} textAnchor="middle" fill="var(--ink)" style={sans}>
            1986–1990 · 32 major cardiovascular trials
          </text>
          <text x={CX} y={148} fontSize={17} textAnchor="middle" fill="var(--text-soft)" style={sans}>
            Each name tag = 1 of 100 participants in an average trial
          </text>
        </g>
        <g opacity={colorCaption}>
          <text x={CX} y={140} fontSize={36} fontWeight={700} textAnchor="middle" fill="var(--ink)" style={sans}>
            <tspan fill={WOMEN}>20 women</tspan> : <tspan fill={MEN}>80 men</tspan>
          </text>
        </g>

        {/* ---------- step 9: women’s share over eight periods ---------- */}
        <Actor opacity={track(g, 0, [[S.TREND, 0.02, 0.12, 1], [S.RECAP, 0, 0.2, 0]])}>
          <TrialChart g={g} narrow={narrow} />
        </Actor>

        {/* ---------- step 11: before / after sex-specific thresholds ---------- */}
        <Actor opacity={track(g, 0, [[S.ADJUST, SCENE_SWAP, SCENE_SWAP + 0.001, 1], [S.REWIND, 0, 0.15, 0]])}>
          <BeforeAfterChart before={at(S.ADJUST, 0.68, 0.82)} after={at(S.ADJUST, 0.78, 0.94)} />
        </Actor>
      </svg>
      {source && <SourceNote>{source}</SourceNote>}
      {burst && (
        <CutoffBurst
          pill={pillRef}
          pillText={pillTextRef}
          label={`${THRESHOLD.single} ng/L cutoff`}
          question={STEPS[S.ADJUST].title ?? ""}
          narrow={narrow}
          progress={burstProgress}
          unitPx={unitPx}
        />
      )}
    </>
  );
}

function ChestPain({ amount }: { amount: number }) {
  return (
    <g transform={`translate(${CHARACTER_CHEST.x} ${CHARACTER_CHEST.y})`} opacity={amount}>
      <g className={amount > 0 ? styles.pulse : undefined}>
        <Heart size={130} fill="#fff" />
      </g>
    </g>
  );
}

function Badge({ x, y, text, solid, width = 124 }: { x: number; y: number; text: string; solid?: boolean; width?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-width / 2} y={-20} width={width} height={30} rx={15} fill={solid ? "var(--ink)" : "#fff"} stroke="var(--ink)" strokeWidth={SW} />
      <text x={0} y={0} fontSize={13} letterSpacing={1} textAnchor="middle" fill={solid ? "#fff" : "var(--ink)"} style={sans}>
        {text}
      </text>
    </g>
  );
}

const CH_LEFT = BARS.x0 - 30;
const CH_RIGHT = BARS.x0 + 7 * BARS.step + BAR_W + 27;
const CH_MID = (CH_LEFT + CH_RIGHT) / 2;

/** Axis, labels and reference line of the trend chart. The bars themselves are the name tags. */
function TrialChart({ g, narrow }: { g: number; narrow: boolean }) {
  const ticks = [0, 20, 40, 60, 80, 100];
  const refY = pctY(DISEASE_BURDEN_SHARE_WOMEN);
  const mx = (x: number) => narrowX(x, narrow);
  const show = (from: number, length = 0.06) => ({ opacity: span(g, S.TREND, from, from + length) });
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={mx(CH_LEFT)} x2={mx(CH_RIGHT)} y1={pctY(t)} y2={pctY(t)} stroke={t === 0 ? "var(--ink)" : "var(--gray-200)"} strokeWidth={t === 0 ? SW : 1} />
          <text x={mx(CH_LEFT) - 9} y={pctY(t) + 5} fontSize={15} textAnchor="end" fill="var(--text-soft)" style={sans}>
            {t}%
          </text>
        </g>
      ))}
      {TRIAL_SHARES.map((d, i) => {
        const mid = mx(BARS.x0 + i * BARS.step + BAR_W / 2);
        const from = i === 0 ? 0.32 : barStart(i) + 0.02;
        return (
          <g key={d.period}>
            <text x={mid} y={BARS.base + 24} fontSize={14} textAnchor="middle" fill="var(--ink)" style={{ ...sans, ...show(from) }}>
              {d.period}
            </text>
            <text x={mid} y={BARS.base + 46} fontSize={16} fontWeight={700} textAnchor="middle" fill={WOMEN} style={{ ...sans, ...show(i === 0 ? 0.42 : from + 0.04) }}>
              {d.value.toFixed(1)}%
            </text>
          </g>
        );
      })}
      <g style={show(0.93, 0.07)}>
        <line x1={mx(CH_LEFT)} x2={mx(CH_RIGHT)} y1={refY} y2={refY} stroke={WOMEN} strokeWidth={SW} strokeDasharray="8 6" />
        <text x={mx(CH_RIGHT) + 12} y={refY - 28} fontSize={15} fill="var(--ink)" style={sans}>
          <tspan x={mx(CH_RIGHT) + 12} fontWeight={700} fontSize={20} fill={WOMEN}>
            {DISEASE_BURDEN_SHARE_WOMEN}%
          </tspan>
          <tspan x={mx(CH_RIGHT) + 12} dy={20}>
            Women’s share of
          </tspan>
          <tspan x={mx(CH_RIGHT) + 12} dy={18}>
            cardiovascular
          </tspan>
          <tspan x={mx(CH_RIGHT) + 12} dy={18}>
            disease burden
          </tspan>
        </text>
      </g>
      <text x={mx(CH_MID)} y={168} fontSize={20} fontWeight={700} textAnchor="middle" fill="var(--ink)" style={{ ...sans, ...show(0.1, 0.1) }}>
        Share of participants in the average trial, by sex
      </text>
      <text x={mx(CH_MID)} y={192} fontSize={15} textAnchor="middle" fill="var(--text-soft)" style={{ ...sans, ...show(0.1, 0.1) }}>
        Each name tag = 5% of participants (rounded to the nearest tag)
      </text>
    </g>
  );
}

const BA = { base: 470, k: 0.09, w: 100 };

/** `before` and `after`: how far those bars have grown (0 → 1). */
function BeforeAfterChart({ before, after }: { before: number; after: number }) {
  const fmt = (n: number) => n.toLocaleString("en-US");
  const groups = [
    { name: "MEN", cx: 560, color: MEN, light: "var(--men-300)", d: IDENTIFIED.men, chip: "+114 (+4%)", range: `${THRESHOLD.single} → ${THRESHOLD.men} ng/L` },
    { name: "WOMEN", cx: 1040, color: WOMEN, light: "var(--women-300)", d: IDENTIFIED.women, chip: "+401 (+25%)", range: `${THRESHOLD.single} → ${THRESHOLD.women} ng/L` },
  ];
  return (
    <g>
      <text x={CX} y={100} fontSize={22} fontWeight={700} textAnchor="middle" fill="var(--ink)" style={sans}>
        Type 1 heart attacks identified
      </text>
      <line x1={380} x2={1220} y1={BA.base} y2={BA.base} stroke="var(--ink)" strokeWidth={SW} />
      {groups.map((g) => {
        const bars = [
          { x: g.cx - BA.w - 6, v: g.d.before, fill: g.light, label: "Before" },
          { x: g.cx + 6, v: g.d.after, fill: g.color, label: "After" },
        ];
        return (
          <g key={g.name}>
            {bars.map((b, i) => {
              const grown = i === 0 ? before : after;
              const h = b.v * BA.k * grown;
              return (
                <g key={b.label}>
                  <rect x={b.x} y={BA.base - h} width={BA.w} height={h} fill={b.fill} stroke="var(--ink)" strokeWidth={SW} opacity={grown > 0 ? 1 : 0} />
                  <text x={b.x + BA.w / 2} y={BA.base - h - 10} fontSize={17} fontWeight={700} textAnchor="middle" fill="var(--ink)" style={sans} opacity={grown}>
                    {fmt(b.v)}
                  </text>
                  <text x={b.x + BA.w / 2} y={BA.base + 22} fontSize={14} textAnchor="middle" fill="var(--text-soft)" style={sans}>
                    {b.label}
                  </text>
                </g>
              );
            })}
            <text x={g.cx + 6 + BA.w / 2} y={BA.base - g.d.after * BA.k - 42} fontSize={21} fontWeight={700} textAnchor="middle" fill={g.color} style={sans} opacity={after}>
              {g.chip}
            </text>
            <text x={g.cx} y={BA.base + 52} fontSize={18} fontWeight={700} letterSpacing={2} textAnchor="middle" fill="var(--ink)" style={sans}>
              {g.name}
            </text>
            <text x={g.cx} y={BA.base + 76} fontSize={15} textAnchor="middle" fill="var(--text-soft)" style={sans}>
              threshold {g.range}
            </text>
          </g>
        );
      })}
    </g>
  );
}
