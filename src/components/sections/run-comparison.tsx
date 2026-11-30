"use client";

import { useState } from "react";
import RubberSegment from "@/components/ui/rubber-segment";
import { CodeBlock } from "@/components/ui/code";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { COMPARISON_CASES } from "@/data/comparison";
import { DOCS_BASE } from "@/data/navigation";

const LOW = 90;
const HIGH = 150;
const pct = (v: number) => ((v - LOW) / (HIGH - LOW)) * 100;
const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2).replace(/0$/, "")}%`;

export function RunComparison() {
  const [value, setValue] = useState(COMPARISON_CASES[0].value);
  const c = COMPARISON_CASES.find((item) => item.value === value)!;
  const gateTone = c.gate === "Fail" ? "text-error" : c.gate === "Pass" ? "text-brand" : "text-warning";

  return (
    <Section id="compare" divided={false} className="pt-0 lg:pt-4">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <SectionHeading id="compare" title="Compare runs before shipping a change.">
            Run the baseline and the candidate in paired blocks. Stormlog estimates the effect
            with an interval, checks it against a budget you set in advance, and exits with a code
            your CI can act on.
          </SectionHeading>
          <CodeBlock
            className="mt-8"
            label="Gate a candidate"
            code={`stormlog infer compare \\
  --baseline base-*.jsonl \\
  --candidate cand-*.jsonl \\
  --gate 'client.e2e.p95=non-inferiority:0.05'`}
          />
          <p className="mt-6">
            <DocLink href={`${DOCS_BASE}/inference_comparison.html`}>Comparing runs</DocLink>
          </p>
        </div>

        <figure className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <RubberSegment
              aria-label="Comparison case"
              items={COMPARISON_CASES.map(({ value, label }) => ({ value, label }))}
              value={value}
              onChange={setValue}
              size="lg"
              className="max-sm:w-full"
            />
            <p className="text-[15px] text-ink-2">{c.summary}</p>
          </div>

          <div className="mt-7 flex gap-5 text-sm text-ink-2">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-ink-3" /> baseline
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-ink" /> candidate
            </span>
            <span className="ml-auto text-ink-3">{c.direction}</span>
          </div>
          {/* Six rows are always reserved, so changing the case never resizes the figure. */}
          <div
            role="img"
            aria-label={c.baseline
              .map((b, i) => `Block ${i + 1}: baseline ${b}, candidate ${c.candidate[i]}`)
              .join(". ")}
            className="mt-4 grid grid-rows-6"
          >
            {Array.from({ length: 6 }, (_, i) => {
              const b = c.baseline[i];
              const d = c.candidate[i];
              return (
                <div key={i} className="grid h-9 grid-cols-[2.5rem_1fr] items-center">
                  <span className="font-mono text-[12px] text-ink-3">b{i + 1}</span>
                  <div className="relative h-full">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
                    {b === undefined ? null : (
                      <>
                        <span
                          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink-3 transition-[left,width] duration-300 ease-out"
                          style={{ left: `${pct(Math.min(b, d))}%`, width: `${pct(Math.max(b, d)) - pct(Math.min(b, d))}%` }}
                        />
                        <span
                          className="absolute top-1/2 size-2.5 -translate-1/2 rounded-full border-2 border-ink-3 bg-surface transition-[left] duration-300 ease-out"
                          style={{ left: `${pct(b)}%` }}
                        />
                        <span
                          className="absolute top-1/2 size-2.5 -translate-1/2 rounded-full bg-ink transition-[left] duration-300 ease-out"
                          style={{ left: `${pct(d)}%` }}
                        />
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div aria-hidden="true" className="ml-10 flex justify-between font-mono text-[11px] text-ink-3">
            {[90, 105, 120, 135, 150].map((v) => (
              <span key={v}>{v}</span>
            ))}
          </div>

          <dl aria-live="polite" className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-[1fr_1.9fr_1fr_1fr]">
            <div>
              <dt className="text-[13px] text-ink-3">Effect</dt>
              <dd className="mt-0.5 font-mono text-[15px] tabular-nums">{signed(c.effect)}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-ink-3">95% interval</dt>
              <dd className="mt-0.5 font-mono text-[15px] tabular-nums">
                {signed(c.lower)} to {signed(c.upper)}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-ink-3">Budget</dt>
              <dd className="mt-0.5 font-mono text-[15px] tabular-nums">{c.budget}%</dd>
            </div>
            <div>
              <dt className="text-[13px] text-ink-3">Gate</dt>
              <dd className={`mt-0.5 text-[15px] font-medium ${gateTone}`}>{c.gate}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-ink-2">
            <code className="font-mono text-[13px]">{c.reason}</code>. {c.exit}.
          </p>
          <figcaption className="mt-auto pt-5 text-sm text-ink-3">
            Cases from the upstream comparison contract tests. They define the gate; they are not
            measurements of a model.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
