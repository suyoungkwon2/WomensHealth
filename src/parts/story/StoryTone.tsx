"use client";

import { useEffect, useRef } from "react";
import styles from "./Story.module.css";

/**
 * Fades the whole screen to black and back as the reader scrolls (no state, no re-render).
 *
 * A black layer covers the whole viewport and its opacity follows the scroll. Because it lies over everything,
 * the parts on either side of a black page darken together with the story sections, so no seam shows.
 * The black pages are bracketed by empty "fade zones" (`data-story-fade="in"` before a black page, `"out"` after it).
 * The layer goes from clear to black ("in") or back ("out") during the whole time a zone crosses the screen: it starts
 * when the zone's top edge appears at the bottom of the screen and is done when its bottom edge has left at the top
 * (a 60dvh zone, so about 1.6 screens of scrolling). The curve is eased at both ends, and the layer's own CSS
 * transition smooths the steps of a mouse wheel, so the change never jumps. The tone is worked out from the zones'
 * positions every time, so it is right after a jump (progress bar, reload) and rewinds when the reader scrolls up.
 * Text on a black page sits above the layer (see `.onTop`), so it stays white.
 */
const START = 1; // the fade starts when a zone's top edge is this far down the screen (1 = bottom edge) …
const END = 0; //   … and is done when its bottom edge is this far down (0 = top edge).

export function StoryTone() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      let tone = 0; // 0 = clear, 1 = black
      for (const zone of document.querySelectorAll<HTMLElement>("[data-story-fade]")) {
        const r = zone.getBoundingClientRect();
        if (r.top > START * vh) break; // this zone is still ahead of the reader, so are the ones after it
        const t = Math.min(1, Math.max(0, (START * vh - r.top) / (r.height - (END - START) * vh)));
        const eased = t * t * (3 - 2 * t); // smoothstep: slow at both ends
        tone = zone.dataset.storyFade === "in" ? eased : 1 - eased;
      }
      layer.current?.style.setProperty("opacity", tone.toFixed(3));
      // the progress bar follows the same tone (dark bar on white pages, light bar on black ones)
      document.documentElement.style.setProperty("--tone", tone.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty("--tone");
    };
  }, []);

  return <div ref={layer} className={styles.tone} aria-hidden="true" />;
}
