"use client";

import { useMemo, useState } from "react";
import { FigureFrame, Slider } from "./frame";
import { seeded } from "./random";

const SPAN_S = 10;
const x = (t: number) => (t / SPAN_S) * 1000;

function fixedRate(rate: number) {
  return Array.from({ length: Math.floor(SPAN_S * rate) }, (_, i) => i / rate);
}

function poisson(rate: number, seed: number) {
  const next = seeded(seed);
  const out: number[] = [];
  // The first request goes out at 0, as Stormlog's open-loop schedules do.
  for (let t = 0; t < SPAN_S; t += -Math.log(1 - next()) / rate) out.push(t);
  return out;
}

/** One worker: each request starts when the previous one ends. */
function closedLoop(latencyMs: number, seed: number) {
  const next = seeded(seed + 1000);
  const out: [number, number][] = [];
  for (let t = 0; t < SPAN_S; ) {
    const d = (latencyMs / 1000) * (0.75 + next() * 0.5);
    out.push([t, Math.min(t + d, SPAN_S)]);
    t += d;
  }
  return out;
}

function Lane({ label, detail, children }: { label: string; detail: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-[13px]">
        <span className="font-mono text-ink">{label}</span>
        <span className="text-ink-3 tabular-nums">{detail}</span>
      </div>
      <svg viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true" className="mt-1.5 h-7 w-full overflow-visible">
        <path d="M0 27.5H1000" stroke="var(--color-line-strong)" vectorEffect="non-scaling-stroke" />
        {children}
      </svg>
    </div>
  );
}

export function ArrivalSchedule() {
  const [rate, setRate] = useState(4);
  const [seed, setSeed] = useState(7);
  const [latency, setLatency] = useState(400);

  const fixed = useMemo(() => fixedRate(rate), [rate]);
  const drawn = useMemo(() => poisson(rate, seed), [rate, seed]);
  const closed = useMemo(() => closedLoop(latency, seed), [latency, seed]);
  const ticks = (times: number[], color: string) =>
    times.map((t, i) => (
      <path key={i} d={`M${x(t)} 4V27`} stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    ));

  return (
    <FigureFrame
      label="Who decides when a request is sent?"
      summary={
        <>
          In 10 s: closed loop sent {closed.length} (the server set the pace), fixed-rate sent {fixed.length}, Poisson seed{" "}
          {seed} sent {drawn.length}. Same seed, same schedule.
        </>
      }
      caption={
        <>
          Illustrative. The closed loop has one worker, so a slower server receives fewer requests. Open-loop schedules are fixed
          before the run starts, so a slow server builds a queue instead of slowing the load. The figure uses its own random
          generator, so its Poisson gaps will not match Stormlog&apos;s for the same seed; what carries over is the property that one
          seed always draws the same schedule.
        </>
      }
    >
      <div className="grid gap-5">
        <Lane label="--arrival closed" detail={`${closed.length} requests`}>
          {closed.map(([s, e], i) => (
            <rect key={i} x={x(s) + 1} y="8" width={Math.max(x(e) - x(s) - 2, 1)} height="19" rx="2" fill="var(--color-elevated)" stroke="var(--color-ink-3)" vectorEffect="non-scaling-stroke" />
          ))}
          {ticks(closed.map(([s]) => s), "var(--color-ink-2)")}
        </Lane>
        <Lane label={`--arrival fixed-rate --rate ${rate}`} detail={`${fixed.length} requests`}>
          {ticks(fixed, "var(--color-ink-2)")}
        </Lane>
        <Lane label={`--arrival poisson --rate ${rate} --seed ${seed}`} detail={`${drawn.length} requests`}>
          {ticks(drawn, "var(--color-brand)")}
        </Lane>
        <div aria-hidden="true" className="flex justify-between font-mono text-[11px] text-ink-3">
          {[0, 2, 4, 6, 8, 10].map((s) => (
            <span key={s}>{s} s</span>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Slider label="Rate" value={rate} min={1} max={10} unit=" req/s" onChange={setRate} />
        <Slider label="Seed" value={seed} min={0} max={50} onChange={setSeed} />
        <Slider label="Server latency" value={latency} min={100} max={2000} step={100} unit=" ms" onChange={setLatency} />
      </div>
    </FigureFrame>
  );
}
