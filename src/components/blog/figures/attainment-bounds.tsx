"use client";

import { useMemo, useState } from "react";
import { FigureFrame, Slider } from "./frame";
import { quantile, seeded } from "./random";

const OFFERED = 200;

// A fixed, seeded latency sample: log-normal around 200 ms with a modest tail.
const LATENCIES = (() => {
  const next = seeded(42);
  return Array.from({ length: OFFERED }, () => {
    const z = Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
    return Math.round(200 * Math.exp(0.35 * z));
  });
})();

type Outcome = "met" | "missed" | "failed" | "unknown";

const COLOR: Record<Outcome, string> = {
  met: "bg-brand",
  missed: "bg-warning",
  failed: "bg-error/80",
  unknown: "border border-ink-3 bg-transparent",
};

const fmt = (v: number) => `${(v * 100).toFixed(1)}%`;

export function AttainmentBounds() {
  const [target, setTarget] = useState(500);
  const [failed, setFailed] = useState(30);
  const [unknown, setUnknown] = useState(10);

  const view = useMemo(() => {
    // The last `failed` requests did not succeed (dropped, rejected, timed out).
    // Among the successes, the first `unknown` could not be judged, such as a server criterion without a joined span.
    const outcomes: Outcome[] = LATENCIES.map((ms, i) => {
      if (i >= OFFERED - failed) return "failed";
      if (i < unknown) return "unknown";
      return ms <= target ? "met" : "missed";
    });
    const count = (o: Outcome) => outcomes.filter((v) => v === o).length;
    const successes = LATENCIES.slice(0, OFFERED - failed).sort((a, b) => a - b);
    const met = count("met");
    const unk = count("unknown");
    const f = failed / OFFERED;
    return {
      outcomes,
      met,
      unk,
      lower: met / OFFERED,
      upper: (met + unk) / OFFERED,
      p99: quantile(successes, 0.99),
      // The failure-penalized p99 sits at level 0.99 / (1 − f) of the successes; past 1 it falls among the failures.
      penalizedInFailures: 0.99 / (1 - f) > 1,
    };
  }, [target, failed, unknown]);

  const p99Passes = view.p99 !== null && view.p99 <= target;

  return (
    <FigureFrame
      label="200 offered requests, judged against one TTFT target"
      summary={
        <>
          p99 over successful requests: {view.p99 === null ? "none" : `${Math.round(view.p99)} ms`}{" "}
          <span className={p99Passes ? "text-brand" : "text-warning"}>({p99Passes ? "under" : "over"} target)</span>. Attainment:{" "}
          {view.lower === view.upper ? fmt(view.lower) : `${fmt(view.lower)} to ${fmt(view.upper)}`} of {OFFERED} offered.
          Failure-penalized p99: {view.penalizedInFailures ? "no value, it falls among the failures" : "has a value"}.
        </>
      }
      caption="Illustrative data, not a measured run. Each square is one offered request. Attainment divides by every offered request, so drops and failures count as misses; a request that could not be judged widens the range instead of moving it."
    >
      <div role="img" aria-label={`${view.met} met, ${view.unk} unknown, ${failed} did not succeed`} className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(25,minmax(0,1fr))] sm:gap-1">
        {view.outcomes.map((o, i) => (
          <span key={i} className={`aspect-square rounded-[2px] transition-colors duration-200 motion-reduce:transition-none ${COLOR[o]}`} />
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-ink-2">
        {(
          [
            ["met", "met"],
            ["missed", "succeeded, too slow"],
            ["failed", "dropped or failed"],
            ["unknown", "could not be judged"],
          ] as const
        ).map(([o, label]) => (
          <li key={o} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-2.5 rounded-[2px] ${COLOR[o]}`} />
            {label}
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Slider label="TTFT target" value={target} min={150} max={800} step={10} unit=" ms" onChange={setTarget} />
        <Slider label="Did not succeed" value={failed} min={0} max={120} onChange={setFailed} />
        <Slider label="Could not be judged" value={unknown} min={0} max={40} onChange={setUnknown} />
      </div>
    </FigureFrame>
  );
}
