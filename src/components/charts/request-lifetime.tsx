/** Explanatory diagram. Widths are schematic, not measured. */
const SPANS = [
  { label: "Dispatch lag", from: 0, to: 8, note: "intended arrival to send" },
  { label: "TTFT", from: 8, to: 42, note: "send to first token" },
  { label: "TPOT", from: 42, to: 100, note: "average gap between output tokens" },
  { label: "E2E", from: 8, to: 100, note: "send to last token" },
];

export function RequestLifetime() {
  return (
    <figure className="mt-7">
      <div className="space-y-3">
        {SPANS.map((span) => (
          <div key={span.label}>
            <div className="flex items-baseline gap-2.5 text-sm">
              <span className="font-mono text-[13px]">{span.label}</span>
              <span className="text-ink-3">{span.note}</span>
            </div>
            <div className="relative mt-1.5 h-3 border-x border-line-strong">
              <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
              {span.label === "TPOT" ? (
                Array.from({ length: 15 }, (_, i) => (
                  <span
                    key={i}
                    className="absolute inset-y-0 w-0.5 bg-brand"
                    style={{ left: `calc(${span.from + (i * (span.to - span.from)) / 14}% - 2px)` }}
                  />
                ))
              ) : (
                <span
                  className={
                    span.label === "TTFT"
                      ? "absolute inset-y-0 rounded-xs bg-brand"
                      : "absolute inset-y-0 rounded-xs bg-ink-3"
                  }
                  style={{ left: `${span.from}%`, width: `${span.to - span.from}%` }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 text-sm text-ink-3">
        One streaming request, drawn schematically.
      </figcaption>
    </figure>
  );
}
