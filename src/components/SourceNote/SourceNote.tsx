"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./SourceNote.module.css";

/**
 * The source line at the bottom of a scene. It never scrolls with the page: it is fixed to the bottom of the
 * viewport and fades in while its pinned (sticky) scene is held in place, and fades out as the scene starts
 * to scroll in or out.
 */
export function SourceNote({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // the nearest sticky ancestor is the pinned scene; its parent is the scroll track that holds it
    let pin: HTMLElement | null = el.parentElement;
    while (pin && getComputedStyle(pin).position !== "sticky") pin = pin.parentElement;
    const track = pin?.parentElement;
    if (!pin || !track) return;

    let raf = 0;
    const check = () => {
      raf = 0;
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const p = pin.getBoundingClientRect();
      const t = track.getBoundingClientRect();
      // held: the scene has reached its sticky position, and the track has not started to carry it away
      setShown(p.top <= top + 1 && t.bottom >= p.bottom - 1 && t.bottom >= innerHeight - 1);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    queue();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <p ref={ref} className={styles.root} data-shown={shown || undefined}>
      {children}
    </p>
  );
}
