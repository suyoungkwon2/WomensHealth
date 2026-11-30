import { CONDITIONS, type Category } from "./conditions";

/**
 * Layout for the coin chart (Figma: "chart 1 - funding amount", "chart 1b - …by category",
 * "chart 2 - funding amount"). All numbers are in SVG user units of a fixed viewBox.
 *
 * 1 coin = $100 million. A coin is PITCH units thick, so a stack's height is exactly
 * proportional to funding: the last coin of a stack is thinner by the leftover fraction
 * (never thinner than 1 unit, so tiny conditions stay visible). Both charts share the same
 * vertical scale and start at zero.
 *
 * Each condition is one rigid "block" of coins. In chart 2 the block keeps its coins together,
 * grows wider, and lands on top of the blocks that fell before it.
 */
export const VIEW = { w: 1280, h: 720 } as const;
export const COIN_MILLIONS = 100;
export const PITCH = 4.6; // thickness of one full coin = $100M
export const UNIT_PER_BILLION = (PITCH * 1000) / COIN_MILLIONS; // 46 units per $1B

export const CHART1 = { left: 76, right: 1256, base: 470, maxBillion: 7 } as const;
export const CHART2 = { left: 76, right: 1256, base: 650, maxBillion: 12 } as const;

/** Coin face radii in chart 1, and how much wider the faces get when the coins are stacked. */
export const COIN_RX = 6.5;
export const COIN_RY = 2.6;
export const STACK_SCALE = 3.4;

export type Group = "female" | "male" | "neutral";

export function groupOf(category: Category): Group {
  if (category.startsWith("female")) return "female";
  if (category.startsWith("male")) return "male";
  return "neutral";
}

/**
 * Scroll stage at which a category's blocks fall into chart 2.
 * Stages 1 and 2 are charts 1 and 1b; neutral coins never fall (they fade out at stage 3).
 */
export const FALL_STAGE: Record<Category, number> = {
  "female-dominant": 3,
  "female-semidominant": 4,
  "male-dominant": 5,
  "male-semidominant": 6,
  "gender-neutral": Infinity,
};

export type Block = {
  id: string;
  category: Category;
  group: Group;
  /** Coin thicknesses, bottom to top. */
  thicknesses: number[];
  /** Block origin = bottom-center of the block, in chart 1 and in chart 2. */
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  fallStage: number;
  /** Position among the blocks of the same category; staggers the fall so blocks land one by one. */
  order: number;
};

export type Column = { condition: string; funding: number; x: number; topY: number };
export type Total = { group: Exclude<Group, "neutral">; funding: number; count: number; x: number; topY: number };

const COLUMN_W = (CHART1.right - CHART1.left) / CONDITIONS.length;
const STACK_X: Record<Exclude<Group, "neutral">, number> = { female: 450, male: 850 };

/** Shorter axis labels (same as the Figma charts) for names that would overflow the chart. */
const DISPLAY_NAME: Record<string, string> = {
  "Perinatal period—Conditions Originating in Perinatal period": "Perinatal period conditions",
};

/** Deterministic wobble so the stacks look hand-piled instead of machine-perfect. */
const wobble = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return (v - Math.floor(v) - 0.5) * 2.4; // -1.2 … +1.2
};

function build() {
  const byFunding = [...CONDITIONS].sort((a, b) => b.funding2019MillionUSD - a.funding2019MillionUSD);

  // Stack order inside a group: dominant conditions at the bottom, semidominant on top.
  const stackRank = (cat: Category) =>
    (["gender-neutral", "female-dominant", "female-semidominant", "male-dominant", "male-semidominant"] as const).indexOf(cat);

  const columns: Column[] = [];
  const x1Of = new Map<string, number>();
  byFunding.forEach((c, col) => {
    const x = CHART1.left + (col + 0.5) * COLUMN_W;
    x1Of.set(c.condition, x);
  });

  // Paint order = stack order (bottom first), so upper blocks cover lower ones in chart 2.
  const ordered = [...byFunding].sort((a, b) => stackRank(a.category) - stackRank(b.category));

  const fill = { female: 0, male: 0 };
  const count = { female: 0, male: 0 };
  const sum = { female: 0, male: 0 };
  const orderInCat: Partial<Record<Category, number>> = {};

  const blocks: Block[] = ordered.map((c, i) => {
    const group = groupOf(c.category);
    const full = Math.floor(c.funding2019MillionUSD / COIN_MILLIONS);
    const frac = c.funding2019MillionUSD / COIN_MILLIONS - full;
    const thicknesses = Array.from({ length: full }, () => PITCH);
    if (frac > 0) thicknesses.push(Math.max(frac * PITCH, 1));
    const height = thicknesses.reduce((a, b) => a + b, 0);

    const x1 = x1Of.get(c.condition)!;
    const block: Block = {
      id: `b${i}`,
      category: c.category,
      group,
      thicknesses,
      p1: { x: x1, y: CHART1.base },
      p2: { x: x1, y: CHART1.base },
      fallStage: FALL_STAGE[c.category],
      order: (orderInCat[c.category] = (orderInCat[c.category] ?? -1) + 1),
    };

    if (group !== "neutral") {
      block.p2 = { x: STACK_X[group] + wobble(i), y: CHART2.base - fill[group] };
      fill[group] += height;
      count[group] += 1;
      sum[group] += c.funding2019MillionUSD;
    }

    columns.push({
      condition: DISPLAY_NAME[c.condition] ?? c.condition,
      funding: c.funding2019MillionUSD,
      x: x1,
      topY: CHART1.base - height,
    });
    return block;
  });

  const totals: Total[] = (["female", "male"] as const).map((g) => ({
    group: g,
    funding: sum[g],
    count: count[g],
    x: STACK_X[g],
    topY: CHART2.base - fill[g],
  }));

  return { blocks, columns, totals };
}

export const LAYOUT = build();

/** "$6.5B" for billions, "$897M" for millions. */
export function formatMoney(millions: number): string {
  return millions >= 1000 ? `$${(millions / 1000).toFixed(1)}B` : `$${Math.round(millions)}M`;
}
