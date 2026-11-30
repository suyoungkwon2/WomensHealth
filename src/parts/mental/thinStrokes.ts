/**
 * Scales every stroke width inside an SVG snippet by `k` (and gives strokes that rely on the
 * default width of 1 an explicit one). Filled shapes are left alone, so only lines get thinner.
 * Used to match the line weight of the exported Figma characters to the rest of Part 2.
 */
export function thinStrokes(svg: string, k: number): string {
  return svg.replace(/<(path|circle|rect|line|ellipse)\b[^>]*>/g, (tag) => {
    if (!/\sstroke="(?!none)/.test(tag)) return tag;
    if (/stroke-width="[\d.]+"/.test(tag)) {
      return tag.replace(/stroke-width="([\d.]+)"/, (_, v: string) => `stroke-width="${(parseFloat(v) * k).toFixed(3)}"`);
    }
    return tag.replace(/\sstroke="/, ` stroke-width="${k}" stroke="`);
  });
}
