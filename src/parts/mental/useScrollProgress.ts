"use client";

import { useEffect, type RefObject } from "react";

/**
 * Binds scroll position to a CSS variable.
 *
 * `ref` must be a tall "track" element that contains one sticky stage. While the
 * stage is pinned, `--p` on the track goes 0 → 1 with the scroll position (and back
 * to 0 when scrolling up). CSS reads `--p`, so nothing re-renders while scrolling.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const header =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 55;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - (window.innerHeight - header);
      const p = travel > 0 ? (header - rect.top) / travel : 0;
      el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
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
    };
  }, [ref]);
}
