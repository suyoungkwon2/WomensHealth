"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import styles from "./physical.module.css";

/** Timeline in milliseconds. Scrolling moves through it (`progress`), so these set proportions, not speed. */
const COVER = 900; //                         the black spreads over the whole screen
const SWAP = { hold: 240, out: 540, in: 440, set: 1000 }; // the label turns into the question
const ZOOM_AT = 2300; //                      after a reading pause the question swells
const END = 2950; //                          …into a white screen
const OUT = { delay: END - 50, duration: 550 }; // which fades away to show the next scene
const TOTAL = OUT.delay + OUT.duration;

const BASE_SIZE = 100; // font size the texts are drawn at before scaling
const SPREAD = 200; //    width and height of .spread in the CSS, before scaling
const CORE = 0.55; //     solid part of the .spread gradient (the rest fades to transparent)

/** Phones: break the question into two lines of similar length. */
function twoLines(text: string) {
  const words = text.split(" ");
  let best = [text];
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (best.length === 1 || Math.max(...lines.map((l) => l.length)) < Math.max(...best.map((l) => l.length))) best = lines;
  }
  return best;
}

/**
 * Full-screen transition out of the zoomed cutoff scene: black spreads from the label pill with a soft gradient
 * edge, the white label turns into the next question, and the question swells into a white screen that fades away.
 * The screen is fully black from about a quarter of the way until two thirds, so the scene underneath changes then.
 */
export function CutoffBurst({
  pill,
  pillText,
  label,
  question,
  narrow,
  progress,
  unitPx,
}: {
  /** The black label on the stage; the transition starts from its place and size. */
  pill: RefObject<SVGRectElement | null>;
  /** The words on that label; the overlay text starts exactly over them. */
  pillText: RefObject<SVGTextElement | null>;
  label: string;
  /** The question the label turns into. */
  question: string;
  narrow: boolean;
  /** 0 → 1 through the transition. */
  progress: number;
  /** Stage scale; the overlay is measured again when it changes (window resize). */
  unitPx: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const spread = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const labelBox = useRef<SVGGElement>(null);
  const labelText = useRef<SVGTextElement>(null);
  const questionBox = useRef<SVGGElement>(null);
  const questionText = useRef<SVGTextElement>(null);
  const lines = narrow ? twoLines(question) : [question];
  const animations = useRef<Animation[]>([]);

  useLayoutEffect(() => {
    const from = pill.current?.getBoundingClientRect();
    const words = pillText.current?.getBoundingClientRect();
    if (!from || !words || !root.current || !spread.current || !flash.current) return;
    if (!labelBox.current || !labelText.current || !questionBox.current || !questionText.current) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cx = from.left + from.width / 2;
    const cy = from.top + from.height / 2;
    const { width: pw, height: ph } = from;

    /* ---------- black spreading from the pill ---------- */
    const area = (w: number, h: number) => `translate(${cx - SPREAD / 2}px, ${cy - SPREAD / 2}px) scale(${w / SPREAD}, ${h / SPREAD})`;
    // The solid core of the final ellipse reaches past the farthest corner.
    const reach = (2 * Math.SQRT2 * 1.03) / CORE;
    const fullW = Math.max(cx, vw - cx) * reach;
    const fullH = Math.max(cy, vh - cy) * reach;
    const cover = spread.current.animate(
      [
        { transform: area(pw / CORE, ph / CORE), opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: area(fullW, fullH), opacity: 1 },
      ],
      { duration: COVER, easing: "cubic-bezier(0.5, 0, 0.3, 1)", fill: "both" },
    );

    /* ---------- the label turns into the question ---------- */
    const at = (x: number, y: number, s: number) => `translate(${x}px, ${y}px) scale(${s})`;
    const timeline = { duration: END, fill: "both" } as const;
    const midY = (cy + vh / 2) / 2;

    const start = words.width / labelText.current.getBBox().width;
    const leaving = labelBox.current.animate(
      [
        { transform: at(cx, cy, start), opacity: 1, filter: "blur(0px)", offset: 0 },
        // stays exactly on the pill until the black has spread past it
        { transform: at(cx, cy, start), opacity: 1, filter: "blur(0px)", offset: SWAP.hold / END, easing: "ease-in" },
        { transform: at(cx, midY, start * 1.7), opacity: 0, filter: "blur(10px)", offset: SWAP.out / END },
        { transform: at(cx, midY, start * 1.7), opacity: 0, filter: "blur(10px)", offset: 1 },
      ],
      timeline,
    );

    const box = questionText.current.getBBox();
    const size = Math.min((vw * (narrow ? 0.84 : 0.7)) / box.width, (vh * 0.4) / box.height);
    const before = { transform: at(cx, midY, size * 0.6), opacity: 0, filter: "blur(10px)" };
    const arriving = questionBox.current.animate(
      [
        { ...before, offset: 0 },
        { ...before, offset: SWAP.in / END, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
        { transform: at(vw / 2, vh / 2, size), opacity: 1, filter: "blur(0px)", offset: SWAP.set / END, easing: "linear" },
        { transform: at(vw / 2, vh / 2, size * 1.06), opacity: 1, filter: "blur(0px)", offset: ZOOM_AT / END, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
        { transform: at(vw / 2, vh / 2, size * 10), opacity: 1, filter: "blur(0px)", offset: 1 },
      ],
      timeline,
    );

    /* ---------- black → white → next scene ---------- */
    const whiten = flash.current.animate(
      [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: (ZOOM_AT + 100) / END },
        { opacity: 1, offset: (END - 60) / END },
        { opacity: 1, offset: 1 },
      ],
      timeline,
    );
    const leave = root.current.animate([{ opacity: 1 }, { opacity: 0 }], { ...OUT, easing: "ease-in", fill: "both" });

    const all = [cover, leaving, arriving, whiten, leave];
    all.forEach((a) => a.pause());
    animations.current = all;
    return () => all.forEach((a) => a.cancel());
  }, [pill, pillText, narrow, unitPx]);

  // Runs after every render (and after the effect above): put every animation at the scrolled-to moment.
  useLayoutEffect(() => {
    animations.current.forEach((a) => (a.currentTime = progress * TOTAL));
  });

  return createPortal(
    <div ref={root} className={styles.burst} aria-hidden="true">
      <div ref={spread} className={styles.spread} />
      <div ref={flash} className={styles.flash} />
      <svg className={styles.burstText}>
        <g ref={labelBox}>
          <text ref={labelText} dy="0.35em" fontSize={BASE_SIZE} textAnchor="middle">
            {label}
          </text>
        </g>
        <g ref={questionBox} className={styles.question} style={{ opacity: 0 }}>
          <text ref={questionText} fontSize={BASE_SIZE} textAnchor="middle">
            {lines.map((line, i) => (
              <tspan key={line} x={0} dy={i === 0 ? `${0.35 - (lines.length - 1) * 0.65}em` : "1.3em"}>
                {line}
              </tspan>
            ))}
          </text>
        </g>
      </svg>
    </div>,
    document.body,
  );
}
