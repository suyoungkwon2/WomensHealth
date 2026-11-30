"use client";

import type { CSSProperties } from "react";
import { FitBoard } from "./FitBoard";
import { PinnedScene, sceneTimeline } from "./PinnedScene";
import { SpeechBubble } from "./SpeechBubble";
import { CASE, INTERVIEW } from "./copy";
import { WOMAN_HEAD, WOMAN_TEAR } from "./avatarAssets";
import { thinStrokes } from "./thinStrokes";
import styles from "./mental.module.css";

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/**
 * One woman, judged twice. The same two signs on both sides:
 *   ✓ (green) = PTSD identified      ✕ (red) = PTSD not identified
 * The questionnaire raises ✕, the clinician raises ✓. A text key repeats the meaning,
 * so color is never the only carrier.
 *
 * Scene timing, in px of scrolling while the stage is pinned (text card has left by ~1230):
 */
const TOTAL = 3900;
const tl = sceneTimeline(0, TOTAL);
const px = (n: number) => Number((n / TOTAL).toFixed(4));
const T = {
  people: { s: px(450), d: px(450) },
  key: { s: px(700), d: px(300) },
  paperArm: { s: px(1250), d: px(450) },
  paperBubble: { s: px(1700), d: px(250) },
  doctorArm: { s: px(2000), d: px(450) },
  doctorBubble: { s: px(2450), d: px(250) },
  caption: { s: px(2850), d: px(250) },
  // hold: 3100 → 3900 (a full screen of scrolling)
};
const rv = (t: { s: number; d: number }) => vars({ "--s": t.s, "--d": t.d });

/** Direction for an arm angle `a` (degrees, clockwise from straight down). */
const dir = (a: number) => [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)] as const;

/**
 * Line weights, matched to the questionnaire illustration at its on-screen size (that board is
 * drawn ~1.2x smaller on screen than this one, so the same look needs lines ~1.2x thinner here).
 */
const OUT = 2.0; // outlines: bodies, arms, hands, signs, bubbles
const TAG = 1.8; // name tags
const BOX = 1.4; // check boxes and the key icons
const FEAT = 1.75; // eyebrows and mouth
const NOSE = 1.45;
const DOC = 1.15; // the doctor is drawn in a 1.15x group; divide by it to get the same on-screen weight

/** The central woman is the exported avatar drawn 3.4x larger; scale her lines to the same weight as the rest. */
const WOMAN_HEAD_THIN = thinStrokes(WOMAN_HEAD, OUT / 3.4);
const WOMAN_TEAR_THIN = thinStrokes(WOMAN_TEAR, OUT / 3.4);

/** Bottom layout (board units): people lifted by LIFT, then name tags → key → caption with clear gaps. */
const LIFT = 50;
const KEY_Y = 570;
const CAPTION_Y = 664;

type Sign = "yes" | "no";
const SIGN_FILL: Record<Sign, string> = { yes: "var(--mh-yes)", no: "var(--mh-no)" };

/** ✓ or ✕ drawn as strokes (no emoji), centred on 0,0. */
function Glyph({ sign, scale = 1 }: { sign: Sign; scale?: number }) {
  return (
    <path
      d={sign === "yes" ? "M-13 1L-4 11L14 -11" : "M-11 -11L11 11M11 -11L-11 11"}
      transform={`scale(${scale})`}
      fill="none"
      stroke="var(--paper)"
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** A handheld sign: stick, square card with ✓ / ✕, and the fist on top of the stick. */
function Paddle({ x, y, sign, skin }: { x: number; y: number; sign: Sign; skin: string }) {
  return (
    <g>
      <line x1={x} y1={y - 4} x2={x} y2={y - 48} stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
      <rect x={x - 32} y={y - 112} width={64} height={64} rx={8} fill={SIGN_FILL[sign]} stroke="var(--ink)" strokeWidth={OUT} />
      <g transform={`translate(${x} ${y - 80})`}>
        <Glyph sign={sign} />
      </g>
      <circle cx={x} cy={y} r={15} fill={skin} stroke="var(--ink)" strokeWidth={OUT} />
    </g>
  );
}

/**
 * Arm = capsule from the shoulder to the hand, plus the hand and sign.
 * `raise` (degrees, CSS rotate) lifts the whole arm about the shoulder; the hand and sign
 * rotate back by the same amount about the hand, so the sign stays upright and attached.
 */
function Arm({
  sx,
  sy,
  rest,
  len = 86,
  sign,
  skin = "var(--paper)",
  raise,
  timing,
}: {
  sx: number;
  sy: number;
  rest: number;
  len?: number;
  sign: Sign;
  /** Fill of the arm and hand (the paper character uses its paper color). */
  skin?: string;
  raise?: number;
  timing?: { s: number; d: number };
}) {
  const [dx, dy] = dir(rest);
  const hx = sx + dx * len;
  const hy = sy + dy * len;
  const body = (
    <>
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke="var(--ink)" strokeWidth={12 + 2 * OUT} strokeLinecap="round" />
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke={skin} strokeWidth={12} strokeLinecap="round" />
    </>
  );
  if (raise === undefined || !timing) {
    return (
      <g>
        {body}
        <Paddle x={hx} y={hy} sign={sign} skin={skin} />
      </g>
    );
  }
  return (
    <g
      className={styles.arm}
      style={vars({
        "--s": timing.s,
        "--d": timing.d,
        "--deg": `${raise}deg`,
        "--ox": `${sx}px`,
        "--oy": `${sy}px`,
        "--hx": `${hx}px`,
        "--hy": `${hy}px`,
      })}
    >
      {body}
      <g className={styles.armKeep}>
        <Paddle x={hx} y={hy} sign={sign} skin={skin} />
      </g>
    </g>
  );
}

/** Speech bubble (shared component), drawn with this scene's outline weight. */
function Bubble(props: { x: number; y: number; w: number; h: number; tx: number; tipY: number; text: string; timing: { s: number; d: number } }) {
  return <SpeechBubble {...props} strokeWidth={OUT} />;
}

function NameTag({ cx, y, w, text }: { cx: number; y: number; w: number; text: string }) {
  return (
    <g>
      <rect x={cx - w / 2} y={y} width={w} height={46} rx={23} fill="var(--paper)" stroke="var(--ink)" strokeWidth={TAG} />
      <text x={cx} y={y + 31} textAnchor="middle" className={styles.svgTag}>
        {text}
      </text>
    </g>
  );
}

/**
 * The questionnaire as a character: a very light warm-gray paper with a slightly darker title band,
 * a few lines, empty check boxes and a small strip of fine grid at the bottom (like the pants on
 * the original characters, but much lighter). Band and grid are clipped to the paper outline.
 */
function PaperBody() {
  const rows = [0, 1, 2];
  return (
    <g>
      <rect x={140} y={230} width={170} height={270} rx={10} fill="var(--mh-warm-50)" />
      <g clipPath="url(#mh-case-paper-clip)">
        <rect x={140} y={230} width={170} height={54} fill="var(--mh-warm-200)" />
        <rect x={140} y={436} width={170} height={64} fill="url(#mh-case-grid)" />
      </g>
      <rect x={140} y={230} width={170} height={270} rx={10} fill="none" stroke="var(--ink)" strokeWidth={OUT} />
      <rect x={160} y={256} width={110} height={7} rx={3.5} fill="var(--mh-warm-400)" />
      <rect x={160} y={274} width={70} height={6} rx={3} fill="var(--mh-warm-400)" />
      {rows.map((i) => (
        <g key={i}>
          <rect x={160} y={318 + i * 52} width={22} height={22} rx={4} fill="var(--paper)" stroke="var(--ink)" strokeWidth={BOX} />
          <rect x={194} y={320 + i * 52} width={92} height={6} rx={3} fill="var(--mh-edge)" />
          <rect x={194} y={331 + i * 52} width={60} height={6} rx={3} fill="var(--mh-edge)" />
        </g>
      ))}
    </g>
  );
}

/**
 * Clinician: light white coat, warm-gray collar / shirt / pocket (shirt and pocket carry the fine
 * grid), a darker warm-gray stethoscope, neutral face. Arms are separate.
 */
function DoctorBody() {
  const st = { stroke: "var(--ink)", strokeWidth: OUT / DOC, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const SHIRT = "M84 118L100 158L116 118Z";
  const TUBE = "M77 120C70 146 84 164 100 164C116 164 130 146 123 120";
  const POCKET = "M126 190H154V222Q154 226 150 226H130Q126 226 126 222Z";
  return (
    <g transform={`translate(815 213) scale(${DOC})`}>
      <path d="M16 240C14 162 40 122 82 116H118C160 122 186 162 184 240Q184 252 172 252H28Q16 252 16 240Z" fill="var(--paper)" {...st} />
      {/* collar strips, shirt with grid, chest pocket with grid */}
      <path d="M82 116L92 168L100 158L84 118Z" fill="var(--mh-warm-100)" />
      <path d="M118 116L108 168L100 158L116 118Z" fill="var(--mh-warm-100)" />
      <path d={SHIRT} fill="url(#mh-case-grid-shirt)" {...st} />
      <path d="M82 116L92 168M118 116L108 168" fill="none" {...st} />
      <path d={POCKET} fill="url(#mh-case-grid-pocket)" {...st} />
      {/* stethoscope: dark outline, warm-gray tube, darker chest piece */}
      <path d={TUBE} fill="none" {...st} strokeWidth={(OUT + 2) / DOC} />
      <path d={TUBE} fill="none" stroke="var(--mh-warm-600)" strokeWidth={2 / DOC} strokeLinecap="round" />
      <circle cx="100" cy="171" r="6.5" fill="var(--mh-warm-700)" {...st} />
      <circle cx="51" cy="80" r="9" fill="var(--paper)" {...st} />
      <circle cx="149" cy="80" r="9" fill="var(--paper)" {...st} />
      <circle cx="100" cy="76" r="48" fill="var(--paper)" {...st} />
      <path d="M53 68C54 40 76 26 100 26C124 26 146 40 147 68C138 58 126 54 100 54C74 54 62 58 53 68Z" fill="var(--ink)" {...st} />
      <path d="M97 27C95 20 91 16 86 15" fill="none" {...st} />
      <path d="M74 71C80 68 87 68 92 71M108 71C113 68 120 68 126 71" fill="none" {...st} strokeWidth={FEAT / DOC} />
      <circle cx="84" cy="81" r="3.6" fill="var(--ink)" />
      <circle cx="116" cy="81" r="3.6" fill="var(--ink)" />
      <path d="M100 80C94 80 94 88 101 90" fill="none" {...st} strokeWidth={NOSE / DOC} />
      <path d="M90 99C96 101 104 101 110 99" fill="none" {...st} strokeWidth={FEAT / DOC} />
    </g>
  );
}

/** Fine-grid textures (same idea as the pants on the original characters, lighter), plus the paper clip. */
function Textures() {
  const cell = 3.2;
  const d = cell / DOC; // the doctor group is scaled by DOC, so shrink the tile to keep the same on-screen grid
  return (
    <defs>
      <pattern id="mh-case-grid" width={cell} height={cell} patternUnits="userSpaceOnUse">
        <rect width={cell} height={cell} fill="var(--mh-warm-100)" />
        <path d={`M${cell} 0H0V${cell}`} fill="none" stroke="var(--mh-warm-300)" strokeWidth={0.5} />
      </pattern>
      <pattern id="mh-case-grid-shirt" width={d} height={d} patternUnits="userSpaceOnUse">
        <rect width={d} height={d} fill="var(--mh-warm-200)" />
        <path d={`M${d} 0H0V${d}`} fill="none" stroke="var(--mh-warm-300)" strokeWidth={0.5 / DOC} />
      </pattern>
      <pattern id="mh-case-grid-pocket" width={d} height={d} patternUnits="userSpaceOnUse">
        <rect width={d} height={d} fill="var(--mh-warm-100)" />
        <path d={`M${d} 0H0V${d}`} fill="none" stroke="var(--mh-warm-300)" strokeWidth={0.5 / DOC} />
      </pattern>
      <clipPath id="mh-case-paper-clip">
        <rect x={140} y={230} width={170} height={270} rx={10} />
      </clipPath>
    </defs>
  );
}

function KeyItem({ x, sign, text }: { x: number; sign: Sign; text: string }) {
  return (
    <g>
      <rect x={x} y={KEY_Y} width={32} height={32} rx={6} fill={SIGN_FILL[sign]} stroke="var(--ink)" strokeWidth={BOX + 0.2} />
      <g transform={`translate(${x + 16} ${KEY_Y + 16})`}>
        <Glyph sign={sign} scale={0.5} />
      </g>
      <text x={x + 44} y={KEY_Y + 23} className={styles.svgKey}>
        {text}
      </text>
    </g>
  );
}

export function InterviewCase() {
  return (
    <PinnedScene
      cards={[
        {
          title: INTERVIEW.title,
          text: (
            <>
              <p>{INTERVIEW.body}</p>
              <div className={styles.overlayNote}>
                <p className="t-caption">{INTERVIEW.note}</p>
              </div>
            </>
          ),
        },
      ]}
      runwayDvh={tl.runwayDvh}
    >
      <FitBoard width={1150} height={700}>
        <svg
          className={styles.abs}
          style={{ left: 0, top: 0 }}
          width={1150}
          height={700}
          viewBox="0 0 1150 700"
          role="img"
          aria-label="The same woman is judged twice. The questionnaire does not flag PTSD; the clinical interview confirms it."
        >
          <Textures />
          <g transform={`translate(0 ${-LIFT})`}>
          {/* Central woman: always visible, never changes. */}
          <svg x={471.3} y={232} width={207.4} height={193.8} viewBox="0 0 61 57">
            <g fill="none" dangerouslySetInnerHTML={{ __html: WOMAN_HEAD_THIN }} />
            <g fill="none" dangerouslySetInnerHTML={{ __html: WOMAN_TEAR_THIN }} />
          </svg>

          {/* Questionnaire character (arms sit behind the paper body) */}
          <g className={styles.rv} style={rv(T.people)}>
            <Arm sx={140} sy={320} rest={25} sign="yes" skin="var(--mh-warm-50)" />
            <Arm sx={310} sy={320} rest={-25} sign="no" skin="var(--mh-warm-50)" raise={-110} timing={T.paperArm} />
            <PaperBody />
            <NameTag cx={225} y={538} w={310} text={CASE.screening.label} />
          </g>
          <Bubble x={60} y={128} w={250} h={60} tx={205} tipY={222} text={CASE.screening.bubble} timing={T.paperBubble} />

          {/* Clinician (arms are in front of the coat) */}
          <g className={styles.rv} style={rv(T.people)}>
            <DoctorBody />
            <Arm sx={849.5} sy={385.5} rest={25} sign="yes" raise={110} timing={T.doctorArm} />
            <Arm sx={1010.5} sy={385.5} rest={-25} sign="no" />
            <NameTag cx={930} y={538} w={262} text={CASE.interview.label} />
          </g>
          <Bubble x={810} y={118} w={240} h={60} tx={930} tipY={226} text={CASE.interview.bubble} timing={T.doctorBubble} />

          </g>

          {/* Key: the same meaning on both sides */}
          <g className={styles.rv} style={rv(T.key)}>
            <KeyItem x={318} sign="yes" text={CASE.key.yes} />
            <KeyItem x={590} sign="no" text={CASE.key.no} />
          </g>

          <text x={575} y={CAPTION_Y} textAnchor="middle" className={`${styles.svgCaption} ${styles.rv}`} style={rv(T.caption)}>
            {CASE.caption}
          </text>
        </svg>
      </FitBoard>
    </PinnedScene>
  );
}
