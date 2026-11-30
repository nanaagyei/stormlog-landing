"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { TtftPlot, X_MAX } from "@/components/charts/ttft-plot";
import { RequestLifetime } from "@/components/charts/request-lifetime";
import { nearestIndex } from "@/components/charts/scale";
import { CodeBlock } from "@/components/ui/code";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { REQUESTS, REQUESTS_MET, SLO_TTFT_MS } from "@/data/captures";
import { DOCS_BASE } from "@/data/navigation";

export function Inference() {
  const [i, setI] = useState(72);
  const plot = useRef<HTMLDivElement>(null);
  const [arrival, ttft, e2e, inFlight] = REQUESTS[i];
  const share = ((REQUESTS_MET / REQUESTS.length) * 100).toFixed(1);

  const onPointerMove = (event: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box) return;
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
    setI(Math.min(last, Math.max(0, next[event.key])));
  };

  return (
    <Section id="inference">
      <SectionHeading id="inference" title="Measure what your inference server delivers.">
        Point <code className="font-mono text-[0.94em] text-ink">stormlog infer profile</code> at
        any OpenAI-compatible endpoint. It sends load on a schedule you choose, times every
        request, and scores the run against your latency target.
      </SectionHeading>

      <figure className="mt-12 rounded-2xl border border-line bg-surface p-4 sm:p-6">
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
          <TtftPlot selected={i} />
        </div>
        <div className="mt-3 pl-12">
          <input
            type="range"
            min={0}
            max={X_MAX}
            step={0.01}
            value={arrival}
            onChange={(event) => setI(nearestIndex(REQUESTS, Number(event.target.value)))}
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
          Recorded with Stormlog 0.4.3 against mlx-lm 0.32.2 serving Qwen2.5-0.5B-Instruct (4-bit)
          on an Apple M1 with 8 GB. Replayed arrivals: 1 request per second, then 8 for ten
          seconds, then 1 again. A small laptop run that shows the shape of the report; it is not a
          benchmark.
        </p>
      </figure>

      <div className="mt-16 grid gap-x-12 gap-y-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h3 className="text-xl font-medium tracking-[-0.015em]">What each number covers</h3>
          <p className="mt-2 max-w-[56ch] leading-relaxed text-ink-2">
            Goodput is the rate of requests that met every target in the SLO. Attainment divides them
            by what was offered, so dropped and failed requests count against the run.
          </p>
          <RequestLifetime />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <CodeBlock
            label="Profile, then analyze"
            code={`stormlog infer profile \\
  --base-url http://localhost:8000/v1 \\
  --model Qwen/Qwen2.5-7B-Instruct \\
  --concurrency 1,8,32 --duration 60 \\
  --slo ttft:500 --vllm-metrics \\
  --output run.jsonl

stormlog infer analyze run.jsonl`}
          />
          <p className="mt-5 leading-relaxed text-ink-2">
            Arrivals can be closed-loop, fixed-rate, Poisson, burst or replayed from a recording.
            The artifact keeps every request, so you can analyze it again without rerunning the
            load.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <DocLink href={`${DOCS_BASE}/inference.html`}>Inference profiling</DocLink>
            <DocLink href={`${DOCS_BASE}/inference_slo.html`}>SLOs and goodput</DocLink>
          </p>
        </div>
      </div>
    </Section>
  );
}
