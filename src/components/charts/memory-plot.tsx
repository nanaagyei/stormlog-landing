import { DETACHED, RETAINED } from "@/data/captures";
import { nearestIndex, stepPath } from "./scale";
import { cn } from "@/lib/utils";

export const T_MAX = 13.2;
const Y_MAX = 450;
const x = (t: number) => (t / T_MAX) * 1000;
const y = (v: number) => 400 - (v / Y_MAX) * 400;
const within = (points: typeof RETAINED.points) => points.filter((p) => p[0] <= T_MAX);

const retained = within(RETAINED.points);
const detached = within(DETACHED.points);
const retainedPath = stepPath(retained, x, y, 1) + `H1000`;
const detachedPath = stepPath(detached, x, y, 1) + `H1000`;

export function memoryAt(t: number) {
  return {
    retained: retained[nearestIndex(retained, t)],
    detached: detached[nearestIndex(detached, t)],
    phase: RETAINED.phases.find((p) => t >= p.start && t <= p.end)?.name ?? "finished",
  };
}

/**
 * Allocated MiB over time for the two recorded runs. Labels are HTML so they
 * keep their size while the plot stretches.
 */
export function MemoryPlot({
  cursor,
  showDetached = true,
  className,
}: {
  cursor?: number;
  showDetached?: boolean;
  className?: string;
}) {
  const at = cursor === undefined ? null : retained[nearestIndex(retained, cursor)];
  return (
    <div className={cn("relative pl-11", className)}>
      <div className="relative h-full">
        {[400, 300, 200, 100, 0].map((v) => (
          <span
            key={v}
            aria-hidden="true"
            className="absolute right-full -translate-y-1/2 pr-3 font-mono text-[11px] text-ink-3 tabular-nums"
            style={{ top: `${(y(v) / 400) * 100}%` }}
          >
            {v}
          </span>
        ))}
        <svg
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
        >
          {[400, 300, 200, 100, 0].map((v) => (
            <path key={v} d={`M0 ${y(v)}H1000`} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
          ))}
          {RETAINED.phases
            .filter((p) => p.name.startsWith("val"))
            .map((p) => (
              <rect
                key={p.name}
                x={x(p.start)}
                y="0"
                width={x(p.end) - x(p.start)}
                height="400"
                fill="var(--color-elevated)"
              />
            ))}
          <path d={`${retainedPath}V400H0Z`} fill="var(--color-brand)" opacity="0.1" />
          {showDetached ? (
            <path d={detachedPath} fill="none" stroke="var(--color-ink-3)" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
          ) : null}
          <path d={retainedPath} fill="none" stroke="var(--color-brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          {at ? (
            <>
              <path d={`M${x(at[0])} 0V400`} stroke="var(--color-ink)" vectorEffect="non-scaling-stroke" opacity="0.5" />
              <path
                d={`M${x(at[0])} ${y(at[1])}h0`}
                stroke="var(--color-ink)"
                strokeWidth="9"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </>
          ) : null}
        </svg>
        {RETAINED.phases.map((p) => (
          <span
            key={p.name}
            aria-hidden="true"
            className={cn(
              "absolute bottom-full pb-2 font-mono text-[11px] whitespace-nowrap text-ink-3",
              p.name.startsWith("train") && "max-sm:hidden"
            )}
            style={{ left: `${x(p.start) / 10}%` }}
          >
            {p.name}
          </span>
        ))}
      </div>
    </div>
  );
}
