/**
 * Legend layout for the Funding charts: places items on one row, each a swatch followed by its label.
 * Text width is estimated from the number of characters (DM Sans averages about 0.53 em per character),
 * which is close enough to keep a steady gap between items when the type size changes.
 */
export const LEGEND_FONT = 17; // keep in sync with .legendText in CoinChart.module.css / RatioChart.module.css
const SWATCH_TO_TEXT = 20; // from the swatch center to the start of its label
const GAP = 30; // from the end of a label to the next swatch center

export const textWidth = (label: string, size = LEGEND_FONT) => label.length * size * 0.53;

/** x of each swatch center (`x`) and label start (`tx`), starting at `x0`. */
export function legendRow(labels: string[], x0 = 38): { x: number; tx: number }[] {
  let x = x0;
  return labels.map((label) => {
    const item = { x, tx: x + SWATCH_TO_TEXT };
    x = item.tx + textWidth(label) + GAP;
    return item;
  });
}
