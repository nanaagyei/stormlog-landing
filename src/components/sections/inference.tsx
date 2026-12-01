"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { TtftPlot, X_MAX } from "@/components/charts/ttft-plot";
import { RequestLifetime } from "@/components/charts/request-lifetime";
import { nearestIndex } from "@/components/charts/scale";
import { TrafficArt } from "@/components/art/glyphs";
import { useScrollProgress } from "@/components/motion/use-scroll-progress";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { REQUESTS, REQUESTS_MET, SLO_TTFT_MS } from "@/data/captures";
import { DOCS_BASE } from "@/data/navigation";

export function Inference() {
  const [i, setI] = useState(72);
  const [reveal, setReveal] = useState(X_MAX);
  const figure = useRef<HTMLElement>(null);
  // Scrolling plays the run until the reader takes the playhead.
  const taken = useRef(false);
  useScrollProgress(
    figure,
    (p) => {
      setReveal(p * X_MAX);
      if (!taken.current) setI(nearestIndex(REQUESTS, p * X_MAX));
    },
    [0.8, 0.06]
  );
  const plot = useRef<HTMLDivElement>(null);
  const [arrival, ttft, e2e, inFlight] = REQUESTS[i];
  const share = ((REQUESTS_MET / REQUESTS.length) * 100).toFixed(1);

  const onPointerMove = (event: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box) return;
    taken.current = true;
    setI(nearestIndex(REQUESTS, ((event.clientX - box.left - 48) / (box.width - 48)) * X_MAX));
  };

  // Keys move by request: a time step would stall between sparse arrivals.
  const onKeyDown = (event: KeyboardEvent) => {
    const last = REQUESTS.length - 1;
    const next: Record<string, number> = {
      ArrowLeft: i - 1,
      ArrowDown: i - 1,
      ArrowRight: i + 1,
      ArrowUp: i + 1,
      PageDown: i - 10,
      PageUp: i + 10,
      Home: 0,
      End: last,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    taken.current = true;
    setI(Math.min(last, Math.max(0, next[event.key])));
  };

  return (
    <Section id="inference" light>
      <SectionHeading id="inference" title="Know what your server delivers.">
        Send real load to any OpenAI-compatible endpoint. Time every request.
      </SectionHeading>

      <figure ref={figure} data-spot className="mt-14 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 text-sm">
          <span>Time to first token, by arrival time</span>
          <span className="text-ink-2">
            {REQUESTS.length} requests sent, 0 failed, {REQUESTS_MET} within {SLO_TTFT_MS} ms ({share}%)
          </span>
        </figcaption>
        <div
          ref={plot}
          onPointerMove={onPointerMove}
          role="img"
          aria-label="Scatter of 130 recorded requests. Before and after the burst, time to first token stays near 200 ms. During ten seconds at 8 requests per second it climbs to almost 4 seconds."
          className="mt-8"
        >
          <TtftPlot selected={i} reveal={reveal} />
        </div>
        <div className="mt-3 pl-12">
          <input
            type="range"
            min={0}
            max={X_MAX}
            step={0.01}
            value={arrival}
            onChange={(event) => {
              taken.current = true;
              setI(nearestIndex(REQUESTS, Number(event.target.value)));
            }}
            onKeyDown={onKeyDown}
            aria-label="Recorded request"
            aria-valuetext={`Request ${i + 1}, arrived at ${arrival.toFixed(1)} seconds, first token after ${ttft} milliseconds`}
            className="scrub"
          />
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-5">
          {[
            ["Request", `${i + 1} of ${REQUESTS.length}`],
            ["Arrived at", `${arrival.toFixed(1)} s`],
            ["First token", `${ttft} ms`],
            ["End to end", `${e2e} ms`],
            ["In flight", String(inFlight)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[13px] text-ink-3">{label}</dt>
              <dd className="mt-0.5 font-mono text-[15px] tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-[80ch] text-sm leading-relaxed text-ink-3">
          mlx-lm 0.32.2, Qwen2.5-0.5B-Instruct (4-bit), Apple M1. Stormlog 0.4.3. A small recorded
          run, not a benchmark.
        </p>
      </figure>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div data-spot data-fade className="min-w-0 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7">
          <h3 className="text-xl font-medium tracking-[-0.025em]">One request, measured four ways</h3>
          <RequestLifetime />
        </div>
        <div data-spot data-fade="0.1" className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-5">
          <h3 className="text-xl font-medium tracking-[-0.025em]">Five shapes of traffic</h3>
          <div className="mt-8">
            <TrafficArt />
          </div>
          <p className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-8">
            <DocLink href={`${DOCS_BASE}/inference.html`}>Inference profiling</DocLink>
            <DocLink href={`${DOCS_BASE}/inference_slo.html`}>SLOs and goodput</DocLink>
          </p>
        </div>
      </div>
    </Section>
  );
}
