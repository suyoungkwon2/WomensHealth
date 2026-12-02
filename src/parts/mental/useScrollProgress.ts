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
      const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
      const header = Number.isNaN(value) ? 55 : value; // 0 is a valid height (the header is only a progress bar)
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

/**
 * Same idea for a block that is NOT pinned: `--p` goes 0 → 1 while the block travels through the
 * viewport (0 = its top edge enters at the bottom, 0.5 = it is centered, 1 = its bottom edge has
 * left at the top). Lets small illustrations animate while the reader reads the text next to them.
 */
export function useViewProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh - rect.top) / (vh + rect.height);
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
