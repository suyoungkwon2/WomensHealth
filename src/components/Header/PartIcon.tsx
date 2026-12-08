import type { PartId } from "@/lib/parts";

/**
 * Small line icon for each part, shown before its name in the progress bar:
 * Physical = a heart, Mental = a brain, Funding = a coin.
 * Drawn with `currentColor`, so it follows the text color of the chip.
 */
export function PartIcon({ part, className }: { part: PartId; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden="true">
      {part === "physical" && (
        <path d="M8 13.6S2 9.9 2 5.9C2 4 3.4 2.6 5.1 2.6c1.2 0 2.3.7 2.9 1.7.6-1 1.7-1.7 2.9-1.7C12.6 2.6 14 4 14 5.9c0 4-6 7.7-6 7.7z" strokeLinejoin="round" />
      )}
      {part === "mental" && (
        <>
          {/* two hemispheres with a centre fold and a few gyri */}
          <path d="M8 3.2C7.3 2.3 5.9 2 4.9 2.6 3.8 2.6 2.9 3.6 3 4.7 2 5.2 1.6 6.5 2.1 7.5 1.6 8.4 1.9 9.7 2.8 10.2c0 1.2 1 2.2 2.2 2.1.6.9 2 1.3 3 .6" strokeLinejoin="round" />
          <path d="M8 3.2c.7-.9 2.1-1.2 3.1-.6 1.1 0 2 1 1.9 2.1 1 .5 1.4 1.8.9 2.8.5.9.2 2.2-.7 2.7 0 1.2-1 2.2-2.2 2.1-.6.9-2 1.3-3 .6" strokeLinejoin="round" />
          <path d="M8 3.2v9.7M5 5.2c.9 0 1.5.6 1.5 1.4M4.4 8.8c.8-.5 1.9-.2 2.3.6M11 5.2c-.9 0-1.5.6-1.5 1.4M11.6 8.8c-.8-.5-1.9-.2-2.3.6" strokeWidth={1} strokeLinecap="round" />
        </>
      )}
      {part === "funding" && (
        <>
          <path d="M2 6.5V10a6 2.3 0 0 0 12 0V6.5" />
          <ellipse cx="8" cy="6.5" rx="6" ry="2.3" />
          <path d="M5 8.7v2.2M8 9v2.3M11 8.7v2.2" strokeWidth={0.9} />
        </>
      )}
    </svg>
  );
}
