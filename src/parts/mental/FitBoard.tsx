"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./mental.module.css";

/**
 * Lays out an illustration on a fixed design-size artboard (the Figma frame size)
 * and scales the whole board to fit the pinned stage, so proportions match Figma.
 */
export function FitBoard({
  width,
  height,
  maxScale = 1.15,
  children,
}: {
  width: number;
  height: number;
  maxScale?: number;
  children: ReactNode;
}) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fit = () => {
      const pad = 16;
      const k = Math.min(
        (el.clientWidth - pad * 2) / width,
        (el.clientHeight - pad * 2) / height,
        maxScale,
      );
      el.style.setProperty("--fit", Math.max(0.2, k).toFixed(4));
      el.dataset.ready = "";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height, maxScale]);

  return (
    <div ref={wrap} className={styles.fit}>
      <div className={styles.board} style={{ width, height }}>
        {children}
      </div>
    </div>
  );
}
