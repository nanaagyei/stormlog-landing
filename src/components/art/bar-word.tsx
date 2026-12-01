"use client";

import { useEffect, useRef } from "react";
import { REDUCED } from "@/components/motion/use-scroll-progress";

/**
 * A word set in memory blocks. Blocks near the pointer light up and lift, and a
 * single sweep runs when the word enters the viewport. Idle otherwise: no loop
 * runs unless something is settling.
 */
export function BarWord({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = matchMedia(REDUCED).matches;
    let blocks: { x: number; y: number; heat: number }[] = [];
    let frame = 0;
    let cell = 7;
    let sweep = still ? 2 : -0.3;
    let seen = still;
    let previous = 0;
    const pointer = { x: -1e4, y: -1e4 };

    const build = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      cell = Math.min(7, Math.max(3, w / 170));
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mask = document.createElement("canvas");
      mask.width = w;
      mask.height = h;
      const m = mask.getContext("2d", { willReadFrequently: true })!;
      const family = getComputedStyle(canvas).fontFamily;
      m.font = `600 100px ${family}`;
      const size = Math.min((w / m.measureText(text).width) * 100, h * 1.02);
      m.font = `600 ${size}px ${family}`;
      m.textAlign = "center";
      m.textBaseline = "alphabetic";
      m.fillText(text, w / 2, h * 0.5 + size * 0.28);
      const data = m.getImageData(0, 0, w, h).data;
      blocks = [];
      for (let y = cell / 2; y < h; y += cell)
        for (let x = cell / 2; x < w; x += cell)
          if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 110) blocks.push({ x, y, heat: 0 });
    };

    const paint = (now: number) => {
      frame = 0;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dt = Math.min(0.05, (now - previous) / 1000 || 0.016);
      previous = now;
      if (seen && sweep < 1.4) sweep += dt * 0.85;
      let busy = seen && sweep < 1.4;
      ctx.clearRect(0, 0, w, h);
      for (const b of blocks) {
        const d = Math.hypot(b.x - pointer.x, b.y - pointer.y);
        const front = Math.exp(-(((b.x / w - sweep) * 9) ** 2));
        const target = Math.max(Math.exp(-((d / 95) ** 2)), still ? 0 : front);
        b.heat += (target - b.heat) * (target > b.heat ? 0.28 : 0.06);
        if (b.heat > 0.01 || target > 0.01) busy = true;
        const passed = still || b.x / w < sweep;
        const t = b.heat;
        const base = passed ? [64, 73, 79] : [20, 24, 27];
        ctx.fillStyle = `rgb(${base[0] + (72 - base[0]) * t} ${base[1] + (214 - base[1]) * t} ${base[2] + (150 - base[2]) * t})`;
        const lift = t * 9;
        ctx.fillRect(b.x - cell * 0.36, b.y - cell * 0.36 - lift, cell * 0.72, cell * 0.72 + lift * 0.5);
      }
      if (busy) wake();
    };
    const wake = () => {
      frame ||= requestAnimationFrame(paint);
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      wake();
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e4;
      wake();
    };
    const resize = new ResizeObserver(() => {
      build();
      wake();
    });
    resize.observe(canvas);
    const visible = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen = true;
        previous = performance.now();
        wake();
      },
      { threshold: 0.35 }
    );
    visible.observe(canvas);
    document.fonts.ready.then(() => {
      build();
      wake();
    });
    if (!still) {
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visible.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [text]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
