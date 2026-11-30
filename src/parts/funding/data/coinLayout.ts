import { CONDITIONS, type Category } from "./conditions";

/**
 * Layout for the coin chart (Figma: "chart 1 - funding amount", "chart 1b - …by category",
 * "chart 2 - funding amount"). All numbers are in SVG user units of a fixed viewBox.
 *
 * 1 coin = $100 million. A coin is 4 units thick, so the stack height is exactly
 * proportional to funding: the last coin of a stack is thinner by the leftover fraction
 * (never thinner than 1 unit, so tiny conditions stay visible). Charts start at zero.
 */
export const VIEW = { w: 1200, h: 700 } as const;
export const COIN_MILLIONS = 100;
export const PITCH = 4; // thickness of one full coin = $100M
export const UNIT_PER_BILLION = (PITCH * 1000) / COIN_MILLIONS; // 40 units per $1B

export const CHART1 = { left: 70, right: 1180, base: 450, maxBillion: 7 } as const;
export const CHART2 = { left: 70, right: 1180, base: 600, maxBillion: 12 } as const;

export type Group = "female" | "male" | "neutral";

export function groupOf(category: Category): Group {
  if (category.startsWith("female")) return "female";
  if (category.startsWith("male")) return "male";
  return "neutral";
}

export type Coin = {
  id: string;
  category: Category;
  group: Group;
  thickness: number;
  /** Position (center of the top face) and x-scale in chart 1 / 1b. */
  p1: { x: number; y: number; sx: number };
  /** Position in chart 2 (colored coins only; neutral coins fade out). */
  p2: { x: number; y: number; sx: number };
  /** Rank of the coin in its final chart-2 stack, bottom = 0. Drives the falling stagger. */
  rank: number;
};

export type Column = {
  condition: string;
  category: Category;
  funding: number;
  x: number;
  topY: number;
};

export type Total = { group: Exclude<Group, "neutral">; funding: number; count: number; x: number; topY: number };

const COLUMN_W = (CHART1.right - CHART1.left) / CONDITIONS.length;
const COIN_RX = 6;
const STACK2_X: Record<Exclude<Group, "neutral">, number> = { female: 420, male: 800 };
const STACK2_RX = 20;

/** Shorter axis labels (same as the Figma charts) for names that would overflow the chart. */
const DISPLAY_NAME: Record<string, string> = {
  "Perinatal period—Conditions Originating in Perinatal period": "Perinatal period conditions",
};

/** Deterministic wobble so the stacks look hand-piled instead of machine-perfect. */
const wobble = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return (v - Math.floor(v) - 0.5) * 3.2; // -1.6 … +1.6
};

function build() {
  const sorted = [...CONDITIONS].sort((a, b) => b.funding2019MillionUSD - a.funding2019MillionUSD);

  const fill: Record<"female" | "male", number> = { female: 0, male: 0 }; // stack height so far
  const count: Record<"female" | "male", number> = { female: 0, male: 0 };
  const sum: Record<"female" | "male", number> = { female: 0, male: 0 };
  const rank: Record<"female" | "male", number> = { female: 0, male: 0 };

  const coins: Coin[] = [];
  const columns: Column[] = [];

  sorted.forEach((c, col) => {
    const group = groupOf(c.category);
    const x1 = CHART1.left + (col + 0.5) * COLUMN_W;
    const full = Math.floor(c.funding2019MillionUSD / COIN_MILLIONS);
    const frac = c.funding2019MillionUSD / COIN_MILLIONS - full;
    const thicknesses = Array.from({ length: full }, () => PITCH);
    if (frac > 0) thicknesses.push(Math.max(frac * PITCH, 1));

    let h1 = 0;
    thicknesses.forEach((t, k) => {
      h1 += t;
      const coin: Coin = {
        id: `${col}-${k}`,
        category: c.category,
        group,
        thickness: t,
        p1: { x: x1, y: CHART1.base - h1, sx: 1 },
        p2: { x: x1, y: CHART1.base - h1, sx: 1 },
        rank: 0,
      };
      if (group !== "neutral") {
        fill[group] += t;
        coin.p2 = {
          x: STACK2_X[group] + wobble(coins.length),
          y: CHART2.base - fill[group],
          sx: STACK2_RX / COIN_RX,
        };
        coin.rank = rank[group]++;
      }
      coins.push(coin);
    });

    if (group !== "neutral") {
      count[group] += 1;
      sum[group] += c.funding2019MillionUSD;
    }
    columns.push({ condition: DISPLAY_NAME[c.condition] ?? c.condition, category: c.category, funding: c.funding2019MillionUSD, x: x1, topY: CHART1.base - h1 });
  });

  const totals: Total[] = (["female", "male"] as const).map((g) => ({
    group: g,
    funding: sum[g],
    count: count[g],
    x: STACK2_X[g],
    topY: CHART2.base - fill[g],
  }));

  return { coins, columns, totals };
}

export const LAYOUT = build();
export const COIN_RX_UNITS = COIN_RX;
export const COIN_RY_UNITS = 2.4;

/** "$6.5B" for billions, "$897M" for millions. */
export function formatMoney(millions: number): string {
  return millions >= 1000 ? `$${(millions / 1000).toFixed(1)}B` : `$${Math.round(millions)}M`;
}
