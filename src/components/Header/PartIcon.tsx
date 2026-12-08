import type { PartId } from "@/lib/parts";

/**
 * Small line icon for each part, shown before its name in the progress bar:
 * Physical = a cylinder (the blood tube), Mental = a head, Funding = a coin.
 * Drawn with `currentColor`, so it follows the text color of the chip.
 */
export function PartIcon({ part, className }: { part: PartId; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden="true">
      {part === "physical" && (
        <>
          <path d="M3.5 4.2V12a4.5 1.7 0 0 0 9 0V4.2" />
          <ellipse cx="8" cy="4.2" rx="4.5" ry="1.7" />
        </>
      )}
      {part === "mental" && (
        <>
          <circle cx="8" cy="6" r="3.4" />
          <path d="M2.4 15c0-3.2 2.5-5.3 5.6-5.3s5.6 2.1 5.6 5.3" />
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
