"use client";

import { useEffect, useRef, type RefObject } from "react";

export const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Calls back with 0..1 while `ref` travels through the viewport. `start` and
 * `end` are the element-top positions, in viewport heights, at 0 and 1; pass
 * "sticky" for a tall wrapper around sticky content. Silent under reduced
 * motion, so callers must render their finished state by default.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress: (p: number) => void,
  range: "sticky" | [start: number, end: number]
) {
  const latest = useRef(onProgress);
  useEffect(() => {
    latest.current = onProgress;
  });
  const [start, end] = range === "sticky" ? [null, null] : range;

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia(REDUCED).matches) return;
    let frame = 0;
    let last = -1;
    const read = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const vh = innerHeight;
      const raw =
        start === null
          ? -box.top / Math.max(1, box.height - vh)
          : (start * vh - box.top) / ((start - end!) * vh);
      const p = Math.min(1, Math.max(0, raw));
      if (p !== last) latest.current((last = p));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [ref, start, end]);
}
