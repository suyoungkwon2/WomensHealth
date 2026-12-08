import type { ReactNode } from "react";
import type { TextOverlayVariant } from "@/components/TextOverlay/TextOverlay";
import type { CoinStage } from "./CoinChart";

/**
 * Story steps for the Funding part (Part 3) — one entry per scroll step.
 * Text is copied from the Figma frames 03-1 … 03-9 ("Women Health Data").
 * The index of each entry is the `step` number the stage graphic receives.
 */
export type FundingStep = {
  /** Figma frame number (e.g. "03-1") or chart name. Also names the placeholder graphic slot. */
  id: string;
  /** Text card. Omit `title`/`body` for a graphic-only step. */
  variant?: TextOverlayVariant;
  title?: string;
  body?: string[];
  /** Citation at the bottom of the stage. Omit when the step has none. */
  source?: ReactNode;
  /**
   * What the pinned stage shows during this step.
   *   0 → nothing (text only)   1 / 2 / 3 → coin chart stage (see CoinChart)
   *   undefined → empty placeholder slot (graphic not built yet)
   */
  chart?: 0 | CoinStage;
  /** Shorter than one screen: this step only shows its graphic, so the reader moves on sooner. */
  short?: boolean;
  /**
   * Step height in screens ×100 (the default is 100). A step's graphic stays for exactly this long, so
   * it sets how long the reader has before the next part arrives.
   */
  dvh?: 50 | 100 | 120;
  /** A little taller than one screen: the graphic stays as it is for a moment before the next step. */
  hold?: boolean;
  /** Make this step tall; scrolling through it drives the chart animation (see FundingGraphic). */
  scrub?: boolean;
  /** Extra annotation drawn on the chart during this step ("gap" = female vs male pile difference). */
  annotate?: "gap";
  /** Named graphic for this step (instead of the coin chart). */
  scene?: "daly" | "ratio";
  /** DALY diagram only: how much of it is shown in this step (1 good health, 2 + disability, 3 + premature death). */
  daly?: 1 | 2 | 3;
  /**
   * Fade this step's graphic (coin chart or named scene) in while the previous step's text card scrolls away: it starts when that
   * card is half a screen up and is fully visible a little later (scroll-linked, so it rewinds too).
   */
  fadeIn?: boolean;
  /** Ratio chart only: show the axis and what the benchmark line (ratio 1) means, without any circles yet. */
  /** Ratio chart before the circles: 0 = axis only, 1 = the benchmark line explained, 2 = + overfunded, 3 = + underfunded. */
  explain?: 0 | 1 | 2 | 3;
  /** Ratio chart only: show just the conditions that mostly affect women or men (drop gender-neutral). */
  focus?: boolean;
  /** Ratio chart only: zoom in on Migraine and Endometriosis (axis re-scaled to 0 – 1.2). */
  zoom?: boolean;
  /**
   * Show this step's text card pinned inside the stage (see FundingGraphic) instead of scrolling it with
   * the page: it stays in place while the steps after it (graphic-only reveals) go by.
   */
  pinned?: boolean;
  /** Put the text card on the left so it doesn't cover a graphic on the right. */
  align?: "left" | "right" | "bottom";
  /** A very small centered card (one short line) instead of the full-size text card. */
  size?: "small";
};

const MIRIN_SOURCE = (
  <>
    Mirin, Arthur A. “Gender Disparity in the Funding of Diseases by the U.S. National Institutes
    of Health.” <em>Journal of Women’s Health</em>, vol. 30, no. 7, 2021, pp. 956–963.
  </>
);

export const FUNDING_STEPS: FundingStep[] = [
  {
    id: "03-1",
    variant: "veil",
    title: "Are we closing the gap?",
    body: [
      "Women’s health may seem to be receiving more attention recently. Therefore, it would be easy to assume that research funding is keeping pace. Let’s investigate if this is true.",
    ],
    source: "Illustrative introduction. No data shown.",
    chart: 0,
  },
  // Graphic-only steps between 03-1 and 03-2: coin chart builds up as the reader scrolls.
  // The coin chart fades in (scroll-linked) as the 03-1 text scrolls away. Then a very small card
  // passes through the middle of the screen to say what the chart shows.
  {
    id: "chart-1",
    chart: 1,
    fadeIn: true,
    hold: true, // after the coins are stacked, show the finished chart for a moment before it gets colored
    size: "small",
    variant: "dark", // shared translucent dark card, white text
    body: ["First, the money. How much funding did each disease receive in 2019?"],
    source: MIRIN_SOURCE,
  }, // every condition, gray coins
  // coins colored by sex dominance; short, so the colored chart is on screen for about 0.75 screens
  // of scrolling (the next step, the scrubbed fall, starts a quarter of a screen after this one)
  { id: "chart-1b", chart: 2, short: true, source: MIRIN_SOURCE },
  // One tall step: scrolling through it plays the whole fall, and stops when the reader stops.
  // The colored stacks fly over and drop, at the same coin size, onto one female and one male pile
  // (chart 2). Axes and labels come back after the coins have landed.
  { id: "chart-2", chart: 3, scrub: true, source: MIRIN_SOURCE },
  {
    id: "03-2",
    chart: 3, // chart 2 stays on stage while the text quotes its totals
    variant: "light",
    title: "The funding numbers look reassuring",
    body: [
      "Based on data collected during a study in 2019, reported funding for conditions affecting predominantly women adds up to $10.8 billion. For conditions affecting predominantly men, the sum is $10.2 billion.",
    ],
    source: MIRIN_SOURCE,
  },
  {
    id: "03-3",
    chart: 3, // chart 2 stays on stage while this text scrolls over it
    annotate: "gap", // mark the $0.6B difference between the two piles
    align: "bottom", // the chart zooms in on the middle of the screen; keep the card below it
    variant: "light",
    title: "More funding. Enough funding?",
    body: [
      "Research studies that are female-dominant and semidominant categories claim a larger sum of funding than those that focus on men. At first glance, that might look reassuring, given the medical needs of women. But a dollar amount alone cannot tell us whether funding is enough.",
    ],
    source: MIRIN_SOURCE,
  },
  {
    id: "03-4",
    scene: "daly", // Figma 03-4 schematic: what a DALY is
    daly: 1, // starts with just the years in good health
    pinned: true, // the text stays on the left until the whole diagram is drawn (through 03-4c)
    dvh: 50,
    variant: "light",
    title: "What the dollar amounts leave out",
    body: [
      "To put funding in context, we also need to assess the impact of specific conditions. The study measures this burden in disability-adjusted life years, or DALYs.",
    ],
    source: MIRIN_SOURCE,
  },
  // Graphic-only steps: each scroll reveals the next part of the diagram. How long each part stays:
  //   03-4  (years in good health only)   0.5 screens
  //   03-4b (+ health lost through disability)   1 screen
  //   03-4c (the whole diagram)   1.2 screens, of which about 1 screen with the diagram fully shown;
  //         it starts fading out when the 03-5 card comes up to it
  { id: "03-4b", scene: "daly", daly: 2, source: MIRIN_SOURCE },
  { id: "03-4c", scene: "daly", daly: 3, dvh: 120, source: MIRIN_SOURCE },
  {
    id: "03-5",
    variant: "dark", // shared translucent dark card, white text
    chart: 0, // nothing behind the card
    title: "A different question",
    body: [
      "Instead of asking which group receives more dollars, ask: how does each condition’s funding align with the estimation of its burden?",
    ],
  },
  {
    id: "03-6",
    scene: "ratio", // Figma "chart 3 - ratio by condition"
    fadeIn: true, // appears gradually as the "A different question" card scrolls up
    explain: 0, // axis only while the card is read; the benchmark is explained in the next steps, then the circles come
    variant: "light",
    title: "Read the ratio",
    body: [
      "Divide actual funding by the study’s estimate. A ratio of 1 means they match. Below 1 means funding falls below the burden-based benchmark. The farther below 1, the larger the shortfall.",
    ],
    source: MIRIN_SOURCE,
  },
  // Graphic-only steps, after the text card has scrolled past: the benchmark line is explained one part at a time.
  { id: "03-6a", scene: "ratio", explain: 1, source: MIRIN_SOURCE },
  { id: "03-6a2", scene: "ratio", explain: 2, source: MIRIN_SOURCE },
  { id: "03-6a3", scene: "ratio", explain: 3, source: MIRIN_SOURCE },
  // Graphic-only step: the circles are drawn, each at its own ratio.
  { id: "03-6b", scene: "ratio", source: MIRIN_SOURCE },
  // Graphic-only step: gender-neutral conditions drop out, the 42 colored ones spread out and grow,
  // so women's and men's conditions are easier to compare. Stays that way through 03-7.
  { id: "03-6c", scene: "ratio", focus: true, source: MIRIN_SOURCE },
  {
    id: "03-7",
    scene: "ratio",
    focus: true,
    variant: "light",
    title: "The larger sum hides the gaps",
    body: [
      "Now the picture changes. Despite receiving large funding sums, 15 of the 26 female-dominant and semidominant conditions fall below the burden-based benchmark. Among the 16 male-dominant and semidominant conditions, only two do.",
    ],
    source: MIRIN_SOURCE,
  },
  {
    id: "03-8",
    scene: "ratio",
    focus: true,
    zoom: true, // zoom in on Migraine and Endometriosis
    align: "right", // keep the card off the zoomed-in part (and the y axis labels) of the chart
    variant: "light",
    title: "For some conditions, the gap is enormous",
    body: [
      "Migraine research received about 8% of its burden-based funding estimate. Endometriosis received about 18%. As these examples indicate, substantial-looking totals can coexist with deep shortfalls for individual conditions.",
    ],
    source: MIRIN_SOURCE,
  },
  {
    id: "03-9",
    variant: "veil", // closing text: shared full-width veil, no graphic behind it
    chart: 0,
    title: "Similar dollars do not mean similar support",
    body: [
      "As a result, although the funding totals looked promising, they concealed how unevenly research support matched disease burden. To understand the gap, we have to ask not just how much is funded—but whether that funding reflects the severity of health impact.",
    ],
    source: MIRIN_SOURCE,
  },
];
