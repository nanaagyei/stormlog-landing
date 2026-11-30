import { REQUESTS, SLO_TTFT_MS } from "@/data/captures";
import { dots } from "./scale";

export const X_MAX = 60;
const Y_MAX = 4200;
const x = (t: number) => (t / X_MAX) * 1000;
const y = (ms: number) => 400 - (ms / Y_MAX) * 400;
const at = (r: (typeof REQUESTS)[number]): [number, number] => [x(r[0]), y(r[1])];

const met = dots(REQUESTS.filter((r) => r[1] <= SLO_TTFT_MS).map(at));
const missed = dots(REQUESTS.filter((r) => r[1] > SLO_TTFT_MS).map(at));
const TICKS = [4000, 3000, 2000, 1000, 0];

/** One dot per recorded request: arrival time against time to first token. */
export function TtftPlot({ selected, reveal = X_MAX }: { selected: number; reveal?: number }) {
  const s = at(REQUESTS[selected]);
  return (
    <div className="pl-12">
      <div className="relative h-[280px] sm:h-[420px]">
        {TICKS.map((v) => (
          <span
            key={v}
            aria-hidden="true"
            className="absolute right-full -translate-y-1/2 pr-3 font-mono text-[11px] whitespace-nowrap text-ink-3 tabular-nums"
            style={{ top: `${y(v) / 4}%` }}
          >
            {v / 1000} s
          </span>
        ))}
        <svg
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
        >
          <rect x={x(20)} y="0" width={x(10)} height="400" fill="var(--color-elevated)" />
          {TICKS.map((v) => (
            <path key={v} d={`M0 ${y(v)}H1000`} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`M0 ${y(SLO_TTFT_MS)}H1000`} stroke="var(--color-ink-2)" vectorEffect="non-scaling-stroke" />
          <clipPath id="ttft-reveal">
            <rect x="-10" y="-20" width={x(reveal) + 10} height="440" />
          </clipPath>
          <g strokeLinecap="round" strokeWidth="7" clipPath="url(#ttft-reveal)">
            <path d={met} stroke="var(--color-brand)" vectorEffect="non-scaling-stroke" />
            <path d={missed} stroke="var(--color-warning)" vectorEffect="non-scaling-stroke" />
          </g>
          <g strokeLinecap="round">
            <path d={`M${s[0]} ${s[1]}h0`} stroke="var(--color-ink)" strokeWidth="11" vectorEffect="non-scaling-stroke" />
          </g>
          <path d={`M${s[0]} ${s[1]}V400`} stroke="var(--color-ink)" opacity="0.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          aria-hidden="true"
          className="absolute right-0 -translate-y-full pb-1 font-mono text-[11px] text-ink-2"
          style={{ top: `${y(SLO_TTFT_MS) / 4}%` }}
        >
          SLO 500 ms
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-full pb-1.5 font-mono text-[11px] text-ink-2"
          style={{ left: `${x(20) / 10}%` }}
        >
          8 req/s
        </span>
      </div>
    </div>
  );
}
