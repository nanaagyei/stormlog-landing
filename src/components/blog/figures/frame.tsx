import type { ReactNode } from "react";

/** Shared shell for the interactive figures embedded in blog articles. */
export function FigureFrame({
  label,
  caption,
  summary,
  children,
}: {
  label: string;
  caption: ReactNode;
  /** One live sentence restating what the figure currently shows, for screen readers and skimmers. */
  summary: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure data-fade className="my-10 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex h-11 items-center justify-between border-b border-line px-5 text-[13px] text-ink-3">
        <span>{label}</span>
        <span className="font-mono text-[11px] tracking-wide uppercase">Interactive</span>
      </div>
      <div className="p-5 sm:p-6">
        {children}
        <div aria-live="polite" className="mt-5 font-mono text-[13px] leading-relaxed text-ink">
          {summary}
        </div>
      </div>
      <figcaption className="border-t border-line px-5 py-4 text-sm leading-relaxed text-ink-3 sm:px-6">
        {caption}
      </figcaption>
    </figure>
  );
}

/** A labelled native range input, styled with the site's `.scrub` thumb. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm text-ink-2">
        {label}
        <span className="font-mono text-[13px] text-ink tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        className="scrub mt-1"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

/** Radio buttons drawn as a segmented control. Native radios keep arrow-key behaviour. */
export function Choice<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-ink-2">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="press relative inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-line-strong px-3.5 text-sm text-ink-2 has-checked:border-ink has-checked:bg-elevated has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-brand"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
