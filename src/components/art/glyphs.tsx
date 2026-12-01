/**
 * Abstract illustrations for the capability cards. They describe ideas, not
 * data, so none carries an axis or a number. Lines draw on scroll.
 */
const line = { fill: "none", pathLength: 1, strokeLinecap: "round" as const };

export function TimelineArt() {
  return (
    <svg viewBox="0 0 640 260" aria-hidden="true" data-draw className="h-auto w-full overflow-visible">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = 60 + i * 34;
        const d = `M0 ${y}C70 ${y} 90 ${y - 6 * i} 150 ${y - 14}S230 ${y - 78 + i * 9} 300 ${y - 70 + i * 11}S400 ${y + 4} 470 ${y - 10}S580 ${y - 44 + i * 6} 640 ${y - 36 + i * 6}`;
        return (
          <path
            key={i}
            {...line}
            data-line
            d={d}
            stroke={i === 2 ? "var(--color-brand)" : "var(--color-ink-3)"}
            strokeWidth={i === 2 ? 2.5 : 1.25}
            opacity={i === 2 ? 1 : 0.55 - i * 0.05}
          />
        );
      })}
    </svg>
  );
}

export function RecorderArt() {
  const ticks = 72;
  return (
    <svg viewBox="0 0 300 300" aria-hidden="true" className="h-auto w-full">
      {[132, 104, 76].map((r, ring) => (
        <g key={r} data-turn={ring}>
          {Array.from({ length: ticks - ring * 14 }, (_, i, all = ticks - ring * 14) => {
            const a = (i / all) * Math.PI * 2;
            const hot = ring === 0 && i > all - 12;
            const len = hot ? 22 : 11;
            const at = (n: number) => `${(150 + Math.cos(a) * n).toFixed(1)} ${(150 + Math.sin(a) * n).toFixed(1)}`;
            return (
              <path
                key={i}
                d={`M${at(r)}L${at(r - len)}`}
                stroke={hot ? "var(--color-error)" : "var(--color-ink-3)"}
                strokeWidth={hot ? 3 : 1.5}
                opacity={hot ? 0.45 + (i - all + 12) * 0.05 : 0.25 + (i / all) * 0.45}
              />
            );
          })}
        </g>
      ))}
      <circle cx="150" cy="150" r="34" fill="var(--color-elevated)" stroke="var(--color-line-strong)" />
      <rect x="138" y="138" width="24" height="24" rx="4" fill="var(--color-error)" />
    </svg>
  );
}

export function RanksArt() {
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true" data-draw className="h-auto w-full overflow-visible">
      {[0, 1, 2, 3].map((i) => {
        const y = 46 + i * 56;
        const strays = i === 2;
        return (
          <g key={i}>
            <path
              {...line}
              data-line
              d={strays ? `M20 ${y}H190C250 ${y} 250 ${y - 40} 310 ${y - 40}H380` : `M20 ${y}H380`}
              stroke={strays ? "var(--color-warning)" : "var(--color-ink-3)"}
              strokeWidth={strays ? 2.5 : 1.5}
              opacity={strays ? 1 : 0.6}
            />
            <rect x="12" y={y - 8} width="16" height="16" rx="4" fill="var(--color-elevated)" stroke={strays ? "var(--color-warning)" : "var(--color-line-strong)"} />
          </g>
        );
      })}
      <circle data-mark cx="196" cy="158" r="7" fill="var(--color-warning)" />
    </svg>
  );
}

export function GrowthArt() {
  return (
    <svg viewBox="0 0 640 260" aria-hidden="true" data-draw className="h-auto w-full overflow-visible">
      {Array.from({ length: 22 }, (_, i) => {
        const h = 16 + i * 7.2 + (i % 4) * 5;
        const gap = Math.max(0, (i - 10) * 4.4);
        return (
          <g key={i} data-mark>
            <rect x={10 + i * 28.6} y={238 - h} width="19" height={h} rx="3" fill="var(--color-line-strong)" />
            {gap ? <rect x={10 + i * 28.6} y={232 - h - gap} width="19" height={gap} rx="3" fill="var(--color-brand)" opacity="0.85" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

/** Five arrival patterns: closed loop, fixed rate, Poisson, burst, replay. */
export function TrafficArt() {
  const patterns: [string, number[]][] = [
    ["Closed loop", [4, 14, 24, 34, 44, 54, 64, 74, 84, 94]],
    ["Fixed rate", [5, 15, 25, 35, 45, 55, 65, 75, 85, 95]],
    ["Poisson", [3, 9, 11, 26, 38, 41, 57, 60, 79, 93]],
    ["Burst", [5, 42, 45, 48, 51, 54, 57, 60, 63, 95]],
    ["Replay", [4, 12, 16, 33, 36, 39, 58, 71, 74, 90]],
  ];
  return (
    <ul className="space-y-4">
      {patterns.map(([name, at]) => (
        <li key={name} className="grid grid-cols-[6.5rem_1fr] items-center gap-4">
          <span className="text-[15px]">{name}</span>
          <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true" className="h-5 w-full overflow-visible">
            <path d="M0 6H100" stroke="var(--color-line-strong)" vectorEffect="non-scaling-stroke" />
            {at.map((x, i) => (
              <path key={x} d={`M${x} 1V11`} stroke={name === "Closed loop" && i % 2 ? "var(--color-ink-3)" : "var(--color-brand)"} strokeWidth="2" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </li>
      ))}
    </ul>
  );
}

/** A normal series with one slow window, found. */
export function SlowWindowArt() {
  return (
    <svg viewBox="0 0 360 120" aria-hidden="true" className="h-auto w-full">
      <rect x="196" y="6" width="84" height="108" rx="8" fill="var(--color-warning)" opacity="0.1" />
      {Array.from({ length: 30 }, (_, i) => {
        const slow = i >= 17 && i <= 22;
        const h = slow ? 44 + Math.sin((i - 17) * 0.63) * 40 : 14 + ((i * 7) % 5) * 3;
        return <rect key={i} data-mark x={6 + i * 11.8} y={108 - h} width="6.5" height={h} rx="2" fill={slow ? "var(--color-warning)" : "var(--color-ink-3)"} opacity={slow ? 1 : 0.5} />;
      })}
    </svg>
  );
}

/** One source, many sinks. */
export function ExportArt() {
  return (
    <svg viewBox="0 0 360 120" aria-hidden="true" className="h-auto w-full">
      {[14, 37, 60, 83, 106].map((y, i) => (
        <g key={y}>
          <path {...line} data-line d={`M56 60C150 60 170 ${y} 300 ${y}`} stroke={i % 2 ? "var(--color-ink-3)" : "var(--color-brand)"} strokeWidth="1.75" />
          <rect data-mark x="300" y={y - 7} width="14" height="14" rx="4" fill="var(--color-elevated)" stroke={i % 2 ? "var(--color-ink-3)" : "var(--color-brand)"} />
        </g>
      ))}
      <rect x="20" y="42" width="36" height="36" rx="8" fill="var(--color-elevated)" stroke="var(--color-brand)" />
    </svg>
  );
}

/** The same content in fewer blocks. */
export function CompactArt() {
  return (
    <svg viewBox="0 0 360 120" aria-hidden="true" className="h-auto w-full">
      {Array.from({ length: 44 }, (_, i) => {
        const col = i % 22;
        const kept = col < 15;
        return <rect key={i} data-mark x={10 + col * 15.6} y={34 + Math.floor(i / 22) * 28} width="11" height="22" rx="3" fill={kept ? "var(--color-brand)" : "none"} stroke={kept ? "none" : "var(--color-line-strong)"} strokeDasharray="3 3" opacity={kept ? 0.9 - col * 0.025 : 1} />;
      })}
    </svg>
  );
}
