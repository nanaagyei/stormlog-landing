"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { REDUCED, useScrollProgress } from "@/components/motion/use-scroll-progress";
import { StormlogMark } from "@/components/ui/stormlog-mark";
import { button } from "@/components/ui/button";
import { CommandLine } from "@/components/ui/code";
import type { Strata, StrataState } from "@/components/art/strata-renderer";

const SHEETS = [
  ["Training", "Memory, phase by phase."],
  ["Artifact", "One saved file. Every later step reads it."],
  ["Inference", "Latency, request by request."],
] as const;

const ramp = (p: number, from: number, to: number) => {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLOListElement>(null);
  const progress = useRef(0);
  const paused = useRef(false);
  const wakeRef = useRef(() => {});
  const [isPaused, setPaused] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);

  useScrollProgress(
    root,
    (p) => {
      // Short viewports are not pinned; see .hero-track.
      if (innerHeight < 620) return;
      progress.current = p;
      const out = ramp(p, 0.06, 0.3);
      if (copy.current) {
        copy.current.style.opacity = String(1 - out);
        copy.current.style.transform = `translateY(${-out * 70}px)`;
        copy.current.style.visibility = out === 1 ? "hidden" : "";
      }
      labels.current?.querySelectorAll<HTMLElement>("li").forEach((li, i) => {
        const on = ramp(p, 0.42 + i * 0.09, 0.56 + i * 0.09);
        li.style.opacity = String(on);
      });
    },
    "sticky"
  );

  useEffect(() => {
    const el = canvas.current!;
    const still = matchMedia(REDUCED).matches;
    const pointer: StrataState["pointer"] = { x: 0, y: 0, inside: false };
    let strata: Strata | null = null;
    let frame = 0;
    let visible = true;
    let clock = 0;
    let previous = 0;
    let cancelled = false;
    let interval = 16;
    let slowFrames = 0;
    let held = false;
    let activeUntil = 0;

    const draw = (now: number) => {
      frame = 0;
      if (!strata) return;
      if (!paused.current) clock += Math.min(50, now - previous || 0);
      // A renderer stuck under 24 fps stops its idle motion and only follows scroll.
      const gap = now - previous;
      if (gap < 250) interval += (gap - interval) * 0.1;
      slowFrames = interval > 42 ? slowFrames + 1 : 0;
      if (slowFrames > 30) held = true;
      previous = now;
      const p = progress.current;
      const wide = innerWidth >= 1024;
      const open = ramp(p, 0.14, 0.62);
      const tall = innerHeight / innerWidth;
      strata.draw(clock, {
        open,
        shift: wide ? [0.43 * (1 - open) - 0.2 * open, -0.04] : innerWidth > innerHeight * 1.3 ? [0.5, -0.04] : [0, -0.46 + open * 0.56],
        distance: wide ? 9.2 + open * 1.7 : 9.2 + Math.max(0, tall - 1.2) * 9 + open * 1.5,
        pointer,
      });
      if (wide && labels.current) {
        labels.current.querySelectorAll<HTMLElement>("li").forEach((li, i) => {
          const [x, y] = strata!.anchors[i];
          li.style.transform = `translate(${x + 18}px, ${y}px) translateY(-50%)`;
        });
      }
      if (visible && !still && ((!held && !paused.current) || now < activeUntil)) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const act = () => {
      activeUntil = performance.now() + 1200;
      wake();
    };
    wakeRef.current = act;
    const onLost = () => setReady(false);
    el.addEventListener("webglcontextlost", onLost);
    const start = async () => {
      const { createStrata } = await import("@/components/art/strata-renderer");
      if (cancelled) return;
      strata = createStrata(el);
      setReady(Boolean(strata));
      wake();
    };
    // After first paint, so the headline stays the largest early paint.
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);

    const onMove = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.y = 1 - ((event.clientY - box.top) / box.height) * 2;
      pointer.inside = event.pointerType !== "touch" && Math.abs(pointer.y) <= 1;
      if (!held) act();
    };
    const onDown = () => {
      strata?.pulse(clock);
      if (!held) act();
    };
    const onLeave = () => {
      pointer.inside = false;
      pointer.x = pointer.y = 0;
      if (!held) act();
    };
    const section = root.current!;
    if (!still) {
      addEventListener("scroll", act, { passive: true });
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerleave", onLeave);
      section.addEventListener("pointerdown", onDown);
    }
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    seen.observe(el);
    const resize = new ResizeObserver(wake);
    resize.observe(el);

    return () => {
      cancelled = true;
      if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number);
      else clearTimeout(idle);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", act);
      el.removeEventListener("webglcontextlost", onLost);
      seen.disconnect();
      resize.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
      strata?.destroy();
    };
  }, []);

  return (
    <section ref={root} id="overview" aria-labelledby="overview-title" className="hero-track relative -mt-[76px]">
      <div className="sticky top-0 h-svh min-h-[620px] overflow-hidden">
        <div aria-hidden="true" className="hero-light absolute inset-0" />
        <canvas
          ref={canvas}
          aria-hidden="true"
          className={`absolute inset-0 size-full transition-opacity duration-1000 ease-out ${ready ? "opacity-100" : "opacity-0"}`}
        />
        {ready === false ? (
          <StormlogMark className="absolute right-[8%] bottom-[12%] size-[min(46vw,460px)] lg:bottom-1/2 lg:translate-y-1/2" />
        ) : null}

        <div className="shell pointer-events-none relative flex h-full flex-col pt-[116px] sm:pt-[132px] lg:justify-center lg:pt-16 lg:pb-10">
          <div ref={copy} className="max-w-[680px]">
            <p className="display hero-in">Stormlog</p>
            <h1
              id="overview-title"
              className="hero-in mt-4 max-w-[15ch] text-[clamp(1.875rem,1.2rem+2.4vw,3.25rem)] leading-[1.06] font-medium tracking-[-0.04em] [animation-delay:70ms] sm:mt-6"
            >
              Profile ML training and inference.
            </h1>
            <p className="hero-in mt-4 max-w-[34ch] text-lg leading-relaxed text-ink-2 [animation-delay:140ms] sm:mt-6 sm:text-xl">
              See what a model does to its hardware. Keep the evidence.
            </p>
            <div className="hero-in pointer-events-auto mt-6 flex flex-wrap items-center gap-3 [animation-delay:210ms] sm:mt-9">
              <span data-magnetic>
                <a href="#quickstart" className={button({ size: "lg" })}>
                  Start profiling
                </a>
              </span>
              <CommandLine command="pip install stormlog" />
            </div>
          </div>
        </div>

        <ol ref={labels} className="hero-labels pointer-events-none absolute inset-x-5 bottom-8 grid gap-3 sm:inset-x-8 lg:inset-0 lg:block">
          {SHEETS.map(([title, detail], i) => (
            <li key={title} className="flex items-center gap-4 lg:absolute lg:top-0 lg:left-0 lg:w-[400px]">
              <span aria-hidden="true" className={`h-px w-10 shrink-0 lg:w-16 ${i === 1 ? "bg-brand" : "bg-ink-3"}`} />
              <span>
                <span className="block text-xl font-medium tracking-[-0.03em] lg:text-3xl">{title}</span>
                <span className="block text-sm leading-snug text-ink-2 sm:text-[15px]">{detail}</span>
              </span>
            </li>
          ))}
        </ol>

        {ready ? <button
          type="button"
          aria-pressed={isPaused}
          aria-label="Pause background motion"
          onClick={() => {
            paused.current = !paused.current;
            setPaused(paused.current);
            wakeRef.current();
          }}
          className="press absolute right-4 bottom-4 grid size-11 place-items-center rounded-lg text-ink-3 hover:bg-elevated hover:text-ink motion-reduce:hidden sm:right-6 sm:bottom-6"
        >
          {isPaused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
        </button> : null}
      </div>
    </section>
  );
}
