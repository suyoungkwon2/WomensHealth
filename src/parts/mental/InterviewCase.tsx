"use client";

import type { CSSProperties } from "react";
import { FitBoard } from "./FitBoard";
import { PinnedScene, sceneTimeline } from "./PinnedScene";
import { CASE, INTERVIEW } from "./copy";
import { WOMAN_HEAD, WOMAN_TEAR } from "./avatarAssets";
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
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** A handheld sign: stick, square card with ✓ / ✕, and the fist on top of the stick. */
function Paddle({ x, y, sign }: { x: number; y: number; sign: Sign }) {
  return (
    <g>
      <line x1={x} y1={y - 4} x2={x} y2={y - 48} stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
      <rect x={x - 32} y={y - 112} width={64} height={64} rx={8} fill={SIGN_FILL[sign]} stroke="var(--ink)" strokeWidth={3} />
      <g transform={`translate(${x} ${y - 80})`}>
        <Glyph sign={sign} />
      </g>
      <circle cx={x} cy={y} r={15} fill="var(--paper)" stroke="var(--ink)" strokeWidth={3} />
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
  raise,
  timing,
}: {
  sx: number;
  sy: number;
  rest: number;
  len?: number;
  sign: Sign;
  raise?: number;
  timing?: { s: number; d: number };
}) {
  const [dx, dy] = dir(rest);
  const hx = sx + dx * len;
  const hy = sy + dy * len;
  const body = (
    <>
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke="var(--ink)" strokeWidth={18} strokeLinecap="round" />
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke="var(--paper)" strokeWidth={12} strokeLinecap="round" />
    </>
  );
  if (raise === undefined || !timing) {
    return (
      <g>
        {body}
        <Paddle x={hx} y={hy} sign={sign} />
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
        <Paddle x={hx} y={hy} sign={sign} />
      </g>
    </g>
  );
}

/** Speech bubble with a tail pointing down to (tx, tipY). */
function Bubble({
  x,
  y,
  w,
  h,
  tx,
  tipY,
  text,
  timing,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tx: number;
  tipY: number;
  text: string;
  timing: { s: number; d: number };
}) {
  const r = 18;
  const d = `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${tx + 14}L${tx} ${tipY}L${tx - 14} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  return (
    <g className={styles.rv} style={rv(timing)}>
      <path d={d} fill="var(--paper)" stroke="var(--ink)" strokeWidth={3} strokeLinejoin="round" />
      <text x={x + w / 2} y={y + h / 2 + 9} textAnchor="middle" className={styles.svgBubble}>
        {text}
      </text>
    </g>
  );
}

function NameTag({ cx, y, w, text }: { cx: number; y: number; w: number; text: string }) {
  return (
    <g>
      <rect x={cx - w / 2} y={y} width={w} height={46} rx={23} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.5} />
      <text x={cx} y={y + 31} textAnchor="middle" className={styles.svgTag}>
        {text}
      </text>
    </g>
  );
}

/** The questionnaire as a character: a tall paper body with a few lines and empty check boxes. */
function PaperBody() {
  const rows = [0, 1, 2];
  return (
    <g>
      <rect x={140} y={230} width={170} height={270} rx={10} fill="var(--paper)" stroke="var(--ink)" strokeWidth={3.2} />
      <rect x={160} y={256} width={110} height={7} rx={3.5} fill="var(--mh-edge)" />
      <rect x={160} y={274} width={70} height={6} rx={3} fill="var(--mh-edge)" />
      {rows.map((i) => (
        <g key={i}>
          <rect x={160} y={318 + i * 52} width={22} height={22} rx={4} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.5} />
          <rect x={194} y={320 + i * 52} width={92} height={6} rx={3} fill="var(--mh-edge)" />
          <rect x={194} y={331 + i * 52} width={60} height={6} rx={3} fill="var(--mh-edge)" />
        </g>
      ))}
    </g>
  );
}

/** Clinician: white coat down to a rounded hem, shirt, stethoscope, neutral face. Arms are separate. */
function DoctorBody() {
  const st = { stroke: "var(--ink)", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <g transform="translate(815 213) scale(1.15)">
      <path d="M16 240C14 162 40 122 82 116H118C160 122 186 162 184 240Q184 252 172 252H28Q16 252 16 240Z" fill="var(--paper)" {...st} />
      <path d="M84 118L100 158L116 118Z" fill="var(--mh-paper-back)" {...st} />
      <path d="M82 116L92 168M118 116L108 168" fill="none" {...st} />
      <path d="M77 120C70 146 84 164 100 164C116 164 130 146 123 120" fill="none" {...st} />
      <circle cx="100" cy="171" r="6.5" fill="var(--mh-edge)" {...st} />
      <circle cx="51" cy="80" r="9" fill="var(--paper)" {...st} />
      <circle cx="149" cy="80" r="9" fill="var(--paper)" {...st} />
      <circle cx="100" cy="76" r="48" fill="var(--paper)" {...st} />
      <path d="M53 68C54 40 76 26 100 26C124 26 146 40 147 68C138 58 126 54 100 54C74 54 62 58 53 68Z" fill="var(--ink)" {...st} />
      <path d="M97 27C95 20 91 16 86 15" fill="none" {...st} />
      <path d="M74 71C80 68 87 68 92 71M108 71C113 68 120 68 126 71" fill="none" {...st} strokeWidth={2} />
      <circle cx="84" cy="81" r="3.6" fill="var(--ink)" />
      <circle cx="116" cy="81" r="3.6" fill="var(--ink)" />
      <path d="M100 80C94 80 94 88 101 90" fill="none" {...st} strokeWidth={1.8} />
      <path d="M90 99C96 101 104 101 110 99" fill="none" {...st} strokeWidth={2} />
    </g>
  );
}

function KeyItem({ x, sign, text }: { x: number; sign: Sign; text: string }) {
  return (
    <g>
      <rect x={x} y={604} width={32} height={32} rx={6} fill={SIGN_FILL[sign]} stroke="var(--ink)" strokeWidth={2.5} />
      <g transform={`translate(${x + 16} 620)`}>
        <Glyph sign={sign} scale={0.5} />
      </g>
      <text x={x + 44} y={627} className={styles.svgKey}>
        {text}
      </text>
    </g>
  );
}

export function InterviewCase() {
  return (
    <PinnedScene
      title={INTERVIEW.title}
      text={
        <>
          <p>{INTERVIEW.body}</p>
          <div className={styles.overlayNote}>
            <p className="t-caption">{INTERVIEW.note}</p>
          </div>
        </>
      }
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
          {/* Central woman: always visible, never changes. */}
          <svg x={471.3} y={232} width={207.4} height={193.8} viewBox="0 0 61 57">
            <g fill="none" dangerouslySetInnerHTML={{ __html: WOMAN_HEAD }} />
            <g fill="none" dangerouslySetInnerHTML={{ __html: WOMAN_TEAR }} />
          </svg>

          {/* Questionnaire character (arms sit behind the paper body) */}
          <g className={styles.rv} style={rv(T.people)}>
            <Arm sx={140} sy={320} rest={25} sign="yes" />
            <Arm sx={310} sy={320} rest={-25} sign="no" raise={-110} timing={T.paperArm} />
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

          {/* Key: the same meaning on both sides */}
          <g className={styles.rv} style={rv(T.key)}>
            <KeyItem x={318} sign="yes" text={CASE.key.yes} />
            <KeyItem x={590} sign="no" text={CASE.key.no} />
          </g>

          <text x={575} y={686} textAnchor="middle" className={`${styles.svgCaption} ${styles.rv}`} style={rv(T.caption)}>
            {CASE.caption}
          </text>
        </svg>
      </FitBoard>
    </PinnedScene>
  );
}
