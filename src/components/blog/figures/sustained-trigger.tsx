"use client";

import { useMemo, useState } from "react";
import { FigureFrame, Slider } from "./frame";
import { seeded } from "./random";

const SPAN = 300;
const PRE = 120;
const POST = 60;
const Y_MAX = 48;
const x = (t: number) => (t / SPAN) * 1000;
const y = (v: number) => 200 - (v / Y_MAX) * 200;

// One scrape per second of vllm:num_requests_waiting: a short 25 s spike, then a lasting backlog.
const SERIES = (() => {
  const next = seeded(11);
  return Array.from({ length: SPAN + 1 }, (_, t) => {
    const noise = next() * 3;
    if (t >= 30 && t < 55) return 26 + noise * 2;
    if (t >= 110 && t < 270) return 30 + noise * 2;
    return noise;
  });
})();

interface Incident {
  violatingFrom: number;
  firedAt: number;
}

/**
 * A simplified model of the documented trigger: Δ = 1 s, the gauge judged on the window minimum,
 * no scrape failures (so G never applies), clear tolerance min(2Δ, F/10), and C = F to rearm.
 */
function simulate(threshold: number, W: number, F: number) {
  const incidents: Incident[] = [];
  const tolerance = Math.min(2, F / 10);
  let state: "inactive" | "pending" | "firing" | "resolving" = "inactive";
  let acc = 0;
  let clear = 0;
  let since = 0;
  let pendingWindows = 0;
  for (let t = W - 1; t <= SPAN; t++) {
    const violating = Math.min(...SERIES.slice(t - W + 1, t + 1)) >= threshold;
    if (state === "inactive" && violating) {
      state = "pending";
      acc = 0;
      clear = 0;
      since = t - W + 1;
    } else if (state === "pending") {
      if (violating) acc += 1;
      else if (++clear > tolerance) {
        state = "inactive";
        pendingWindows++;
      }
      if (state === "pending" && acc >= F) {
        state = "firing";
        incidents.push({ violatingFrom: since, firedAt: t });
      }
    } else if (state === "firing" && !violating) {
      state = "resolving";
      clear = 0;
    } else if (state === "resolving") {
      if (violating) state = "firing";
      else if (++clear >= F) state = "inactive";
    }
  }
  return { incidents, resets: pendingWindows };
}

export function SustainedTrigger() {
  const [threshold, setThreshold] = useState(24);
  const [W, setW] = useState(30);
  const [F, setF] = useState(60);
  const hold = Math.max(F, W);
  const { incidents, resets } = useMemo(() => simulate(threshold, W, hold), [threshold, W, hold]);

  const line = SERIES.map((v, t) => `${t === 0 ? "M" : "L"}${x(t)} ${y(v)}`).join("");

  return (
    <FigureFrame
      label="When does a backlog become an incident?"
      summary={
        incidents.length === 0 ? (
          <>No incident. {resets > 0 ? `The trigger went pending ${resets} time(s) and reset before the hold time.` : "No window stayed at or above the threshold."}</>
        ) : (
          <>
            {incidents.length} incident(s). The first fired at {incidents[0].firedAt} s; its evidence runs from{" "}
            {Math.max(incidents[0].violatingFrom, incidents[0].firedAt - PRE)} s to {Math.min(incidents[0].firedAt + POST, SPAN)} s.
            {resets > 0 ? ` ${resets} shorter episode(s) reset without firing.` : ""}
          </>
        )
      }
      caption={
        <>
          Illustrative series, and a simplified model of the rules in Stormlog&apos;s incident capture docs: one scrape a second, the
          gauge judged on its minimum over the window, no failed scrapes. The shaded band is what the incident bundle keeps: back to
          the start of the first violating window (at most 120 s), and 60 s after the firing. Hold time can&apos;t go below the window.
        </>
      }
    >
      <div className="pl-8">
        <div className="relative h-[180px] sm:h-[220px]">
          {[0, 16, 32, 48].map((v) => (
            <span key={v} aria-hidden="true" className="absolute right-full -translate-y-1/2 pr-2 font-mono text-[11px] text-ink-3 tabular-nums" style={{ top: `${y(v) / 2}%` }}>
              {v}
            </span>
          ))}
          <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            {incidents.map((inc) => {
              const from = Math.max(inc.violatingFrom, inc.firedAt - PRE);
              const to = Math.min(inc.firedAt + POST, SPAN);
              return <rect key={inc.firedAt} x={x(from)} y="0" width={x(to) - x(from)} height="200" fill="rgb(64 197 137 / 0.12)" />;
            })}
            {[0, 16, 32, 48].map((v) => (
              <path key={v} d={`M0 ${y(v)}H1000`} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={line} fill="none" stroke="var(--color-ink-2)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d={`M0 ${y(threshold)}H1000`} stroke="var(--color-warning)" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
            {incidents.map((inc) => (
              <path key={inc.firedAt} d={`M${x(inc.firedAt)} 0V200`} stroke="var(--color-brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {incidents.map((inc) => (
            <span key={inc.firedAt} aria-hidden="true" className="absolute bottom-full pb-1 font-mono text-[11px] text-brand" style={{ left: `${x(inc.firedAt) / 10}%` }}>
              fires
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="mt-1.5 flex justify-between font-mono text-[11px] text-ink-3">
          {[0, 60, 120, 180, 240, 300].map((s) => (
            <span key={s}>{s} s</span>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Slider label="at_least" value={threshold} min={4} max={40} onChange={setThreshold} />
        <Slider label="window_seconds (W)" value={W} min={5} max={60} step={5} unit=" s" onChange={setW} />
        <Slider label="hold_seconds (F)" value={hold} min={5} max={120} step={5} unit=" s" onChange={setF} />
      </div>
    </FigureFrame>
  );
}
