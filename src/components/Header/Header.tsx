"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PARTS, type PartId } from "@/lib/parts";
import { PartIcon } from "./PartIcon";
import styles from "./Header.module.css";

/**
 * Scroll progress bar fixed to the top edge (replaces the old header bar).
 * It is split into segments — the intro, one per part and the outro — whose widths follow how long they are to scroll
 * through (but never less than the width of their name label), and fills from the left as the reader scrolls. Click or drag anywhere on it to jump to that point.
 * Hovering shows which segment the pointer is over. Keyboard: arrow keys move by one screen, Home / End jump.
 *
 * Segment starts are the part sections (`#physical`, `#mental`, `#funding`) and the conclusion (`#conclusion`, the
 * Outro); the cards between parts belong to the part before them.
 */
type Segment = { label: string; part: PartId | null; start: number; end: number };

const SEGMENTS: { id: string | null; label: string; part: PartId | null }[] = [
  { id: null, label: "Intro", part: null },
  ...PARTS.map((p) => ({ id: p.id as string | null, label: p.label, part: p.id as PartId })),
  { id: "conclusion", label: "Outro", part: null }, // starts at the closing text card ("Across blood tests, …")
];

/** How long the name of a part stays up after the reader scrolls into it. */
const ANNOUNCE_MS = 2600;

export function Header() {
  const [segments, setSegments] = useState<Segment[]>([]);
  const fills = useRef<(HTMLElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const progress = useRef(0);
  // The segment the reader is in. When it changes to one of the three parts, its name chip shows for a moment
  // (`announce`), so the move to the next part is visible.
  const current = useRef(-1);
  const [announce, setAnnounce] = useState(-1);
  const announceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // measure where each segment starts, as a fraction of the total scroll distance
  const measure = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    const starts = SEGMENTS.map((s) => {
      if (!s.id) return 0;
      const el = document.getElementById(s.id);
      return el ? Math.min(1, (el.getBoundingClientRect().top + window.scrollY) / max) : 1;
    });
    setSegments(SEGMENTS.map((s, i) => ({ label: s.label, part: s.part, start: starts[i], end: starts[i + 1] ?? 1 })));
  }, []);

  // fill each segment according to the scroll position (written straight to the DOM, no re-render)
  const paint = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.current = p;
    root.current?.setAttribute("aria-valuenow", String(Math.round(p * 100)));
    segments.forEach((s, i) => {
      const f = s.end > s.start ? Math.min(1, Math.max(0, (p - s.start) / (s.end - s.start))) : 0;
      fills.current[i]?.style.setProperty("--f", f.toFixed(4));
    });
    // which segment is the reader in now?
    let now = -1;
    segments.forEach((s, i) => {
      if (p >= s.start) now = i;
    });
    if (now !== current.current) {
      const first = current.current === -1; // first paint after loading: no announcement
      current.current = now;
      if (!first && segments[now]?.part) {
        setAnnounce(now);
        if (announceTimer.current) clearTimeout(announceTimer.current);
        announceTimer.current = setTimeout(() => setAnnounce(-1), ANNOUNCE_MS);
      } else if (!segments[now]?.part) {
        setAnnounce(-1);
      }
    }
  }, [segments]);

  useEffect(
    () => () => {
      if (announceTimer.current) clearTimeout(announceTimer.current);
    },
    [],
  );

  useEffect(() => {
    // the observer reports once right after it starts, which does the first measurement
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    // first paint on the next frame (it may update state: the part announcement)
    let frame = requestAnimationFrame(() => ((frame = 0), paint()));
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), paint()));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [paint]);

  const jumpTo = (fraction: number) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // instant: the graphics follow the scroll position, so there is nothing to animate through
    window.scrollTo({ top: Math.min(1, Math.max(0, fraction)) * max, behavior: "instant" });
  };
  // Segments have a minimum width, so their widths are not exactly proportional to the scroll distance.
  // Map the pointer to the segment under it, then to the position inside that segment's scroll range.
  const fractionAt = (clientX: number) => {
    for (let i = 0; i < segments.length; i++) {
      const el = fills.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX <= r.right) {
        const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
        return segments[i].start + (segments[i].end - segments[i].start) * f;
      }
    }
    return 1;
  };

  return (
    <div
      ref={root}
      className={styles.root}
      role="slider"
      tabIndex={0}
      aria-label="Scroll progress. Click or drag to jump to another point in the story."
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        jumpTo(fractionAt(e.clientX));
      }}
      onPointerMove={(e) => dragging.current && jumpTo(fractionAt(e.clientX))}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={(e) => {
        const step = window.innerHeight;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") window.scrollBy({ top: step, behavior: "instant" });
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") window.scrollBy({ top: -step, behavior: "instant" });
        else if (e.key === "Home") window.scrollTo({ top: 0, behavior: "instant" });
        else if (e.key === "End") window.scrollTo({ top: max, behavior: "instant" });
        else return;
        e.preventDefault();
      }}
    >
      {segments.map((s, i) => (
        <div
          key={s.label}
          className={styles.segment}
          data-announce={announce === i || undefined}
          style={{ flexGrow: Math.max(s.end - s.start, 0.0001) }}
          ref={(el) => {
            fills.current[i] = el;
          }}
        >
          <span className={styles.fill} />
          <span className={styles.label}>
            {s.part && <PartIcon part={s.part} className={styles.icon} />}
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}
