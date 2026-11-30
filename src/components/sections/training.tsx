"use client";

import { useRef, useState, type PointerEvent } from "react";
import { MemoryPlot, memoryAt, T_MAX } from "@/components/charts/memory-plot";
import { CodeBlock } from "@/components/ui/code";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { DOCS_BASE } from "@/data/navigation";

const CAPABILITIES = [
  ["Timelines", "Allocated, reserved and device memory, sampled per phase, across PyTorch, TensorFlow, JAX and MLX."],
  ["Growth and gaps", "Alert thresholds plus growth, fragmentation and hidden-gap analysis where the backend exposes the counters."],
  ["OOM flight recorder", "Keeps the events before an out-of-memory error and writes them to a bounded dump."],
  ["Ranks", "Merges exports from a distributed run and points at the rank and phase that moved first."],
] as const;

export function Training() {
  const [t, setT] = useState(6.9);
  const plot = useRef<HTMLDivElement>(null);
  const { retained, detached, phase } = memoryAt(t);

  const onPointerMove = (event: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box) return;
    const ratio = (event.clientX - box.left - 44) / (box.width - 44);
    setT(Math.min(T_MAX, Math.max(0, ratio * T_MAX)));
  };

  return (
    <Section id="training">
      <span id="features" className="relative -top-4 block" aria-hidden="true" />
      <SectionHeading id="training" title="Understand memory behavior during training.">
        A peak number cannot tell you when memory started to climb, or which phase was running. Stormlog samples the allocator for the whole run and saves the timeline, so you
        can look at it after the process is gone.
      </SectionHeading>

      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <figure className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6 lg:col-span-8">
          <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
            <span className="text-ink">Allocated memory, MiB</span>
            <span className="flex flex-wrap gap-x-5 gap-y-1 text-ink-2">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-0.5 w-4 bg-brand" />
                loss tensor kept
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-0.5 w-4 bg-ink-3" />
                loss.item() kept
              </span>
            </span>
          </figcaption>
          <div
            ref={plot}
            onPointerMove={onPointerMove}
            role="img"
            aria-label="Two recorded runs. Keeping the validation loss tensor, allocated memory is flat in every training phase and climbs about 134 MiB in every validation phase, reaching 402 MiB. Keeping loss.item(), it stays near zero."
            className="mt-10"
          >
            <MemoryPlot cursor={t} className="h-[260px] sm:h-[340px]" />
          </div>
          <div className="mt-3 pl-11">
            <input
              type="range"
              min={0}
              max={T_MAX}
              step={0.1}
              value={t}
              onChange={(event) => setT(Number(event.target.value))}
              aria-label="Time in the recorded run"
              aria-valuetext={`${retained[0].toFixed(1)} seconds, ${phase}, ${retained[1]} MiB allocated`}
              className="scrub"
            />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
            {[
              ["Time", `${retained[0].toFixed(1)} s`],
              ["Phase", phase],
              ["loss kept", `${retained[1].toFixed(1)} MiB`],
              ["loss.item() kept", `${detached[1].toFixed(1)} MiB`],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[13px] text-ink-3">{label}</dt>
                <dd className="mt-0.5 font-mono text-[15px] tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </figure>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-4">
          <CodeBlock
            label="The line that differs"
            code={`# keeps the autograd graph alive
val_losses.append(loss)

# keeps one number
val_losses.append(loss.item())`}
          />
          <CodeBlock
            label="Record and inspect"
            code={`gpumemprof track --duration 30 \\
  --interval 0.5 \\
  --output track.json --format json
gpumemprof analyze track.json`}
          />
          <p className="text-sm leading-relaxed text-ink-3">
            Two recorded runs of the same small model, different in that one line. Validation ran
            without <code className="font-mono text-[13px]">torch.no_grad()</code>. Stormlog 0.4.3,
            PyTorch 2.15 on MPS, Apple M1.
          </p>
        </div>
      </div>

      <dl className="mt-14 grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {CAPABILITIES.map(([term, detail]) => (
          <div key={term} className="max-w-[34rem]">
            <dt className="font-medium">{term}</dt>
            <dd className="mt-1.5 leading-relaxed text-ink-2">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-10">
        <DocLink href={`${DOCS_BASE}/usage.html`}>Training usage guide</DocLink>
      </p>
    </Section>
  );
}
