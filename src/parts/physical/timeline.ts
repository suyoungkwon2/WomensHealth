"use client";

import { useEffect, useState } from "react";

/**
 * Scroll-driven timeline for the Physical stage.
 *
 * Everything on the stage is a pure function of one number, `g`:
 *   g = step + t     (step: index in STEPS, t: 0 → 1 progress of that step's animation)
 * Scrolling forward plays the animations, scrolling back rewinds them, and nothing can get
 * out of sync with the text cards because there are no timers or time-based transitions.
 *
 * A step starts when its top reaches the top of the stage. Its animation runs over the next
 * `run` screens of scrolling (STEPS in data.ts), while its text card rises into view.
 * The only time-based part is the first-load intro (g from 0 to 1).
 */

const INTRO = { delay: 100, duration: 2400 }; // ms
const SMOOTH = 90; // ms: eases out the jumps of a mouse wheel

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (v: number) => v * v * (3 - 2 * v);
export const lerp = (a: number, b: number, v: number) => a + (b - a) * v;

/** 0 → 1 while the animation of `step` goes from `from` to `to` (0 before, 1 afterwards). */
export const span = (g: number, step: number, from: number, to: number) => smoothstep(clamp01((g - step - from) / (to - from)));

/** [step, from, to, value]: during that part of the step, change to `value`. List keys in story order. */
export type Key = readonly [number, number, number, number];

/** Value of a property at `g`: starts at `base` and moves through its keys. */
export function track(g: number, base: number, keys: readonly Key[]) {
  return keys.reduce((v, [step, from, to, next]) => lerp(v, next, span(g, step, from, to)), base);
}

/** The step that is playing at `g`. */
export const stepAt = (g: number, count: number) => Math.min(count - 1, Math.max(0, Math.ceil(g) - 1));

/**
 * Current `g`, read from the scroll position of the section `id`.
 * With reduced motion every step shows its finished state right away.
 */
export function useTimeline(id: string, runs: readonly number[], reduced: boolean) {
  const [g, setG] = useState(0);

  useEffect(() => {
    const section = document.getElementById(id);
    const stage = section?.firstElementChild as HTMLElement | null | undefined;
    if (!section || !stage) return;
    const steps = Array.from(section.querySelectorAll<HTMLElement>("[data-scrolly-step]"));

    let frame = 0;
    let last = 0;
    let current: number | null = null;
    const mounted = performance.now();

    const read = (intro: number) => {
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      let active = 0;
      let scrolled = 0; // pixels scrolled past the start of the active step
      for (let i = 0; i < steps.length; i++) {
        const y = top - steps[i].getBoundingClientRect().top;
        if (y < -1) break;
        active = i;
        scrolled = y;
      }
      if (reduced) return active + 1;
      if (active === 0) return intro;
      const length = (runs[active] ?? 0) * stage.offsetHeight;
      return active + (length ? clamp01(scrolled / length) : 1);
    };

    const tick = (now: number) => {
      frame = 0;
      const intro = clamp01((now - mounted - INTRO.delay) / INTRO.duration);
      const target = read(intro);
      const dt = last ? Math.min(64, now - last) : 16;
      // Follow the scroll closely; jump straight there on first paint and on long jumps (header links).
      const jump = current === null || reduced || Math.abs(target - current) > 1.5;
      current = jump ? target : lerp(current as number, target, 1 - Math.exp(-dt / SMOOTH));
      if (Math.abs(target - current) < 0.0005) current = target;
      setG(current);
      const moving = current !== target || (!reduced && intro < 1 && target <= 1);
      last = moving ? now : 0;
      if (moving) request();
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [id, runs, reduced]);

  return g;
}
