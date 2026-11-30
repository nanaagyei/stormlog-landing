"use client";

import { useRef, useState, type PointerEvent } from "react";
import { MemoryPlot, memoryAt, T_MAX } from "@/components/charts/memory-plot";
import { GrowthArt, RanksArt, RecorderArt, TimelineArt } from "@/components/art/glyphs";
import { useScrollProgress } from "@/components/motion/use-scroll-progress";
import { CodeBlock } from "@/components/ui/code";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { DOCS_BASE } from "@/data/navigation";

const CAPABILITIES = [
  { title: "Timelines", detail: "Every phase, every backend.", Art: TimelineArt, span: "lg:col-span-7", art: "mt-auto pt-10" },
  { title: "OOM flight recorder", detail: "The moments before the crash.", Art: RecorderArt, span: "lg:col-span-5", art: "mx-auto mt-auto w-full max-w-[300px] pt-8" },
  { title: "Ranks", detail: "Find the one that diverged.", Art: RanksArt, span: "lg:col-span-5", art: "mt-auto pt-8" },
  { title: "Growth and gaps", detail: "What the allocator does not show.", Art: GrowthArt, span: "lg:col-span-7", art: "mt-auto pt-10" },
];

export function Training() {
  const [t, setT] = useState(6.9);
  const [reveal, setReveal] = useState(T_MAX);
  const plot = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLElement>(null);
  // Scrolling plays the run until the reader takes the playhead.
  const taken = useRef(false);
  useScrollProgress(
    figure,
    (p) => {
      setReveal(p * T_MAX);
      if (!taken.current) setT(p * T_MAX);
    },
    [0.85, 0.06]
  );
  const { retained, detached, phase } = memoryAt(t);

  const onPointerMove = (event: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box) return;
    taken.current = true;
    const ratio = (event.clientX - box.left - 44) / (box.width - 44);
    setT(Math.min(T_MAX, Math.max(0, ratio * T_MAX)));
  };

  return (
    <Section id="training">
      <span id="features" className="relative -top-4 block" aria-hidden="true" />
      <SectionHeading id="training" title="See where memory went.">
        A peak is one number. Stormlog keeps the whole run.
      </SectionHeading>

      <div className="mt-14 grid gap-5 lg:grid-cols-12">
        <figure ref={figure} data-spot className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6 lg:col-span-8">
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
            <MemoryPlot cursor={t} reveal={reveal} className="h-[260px] sm:h-[400px]" />
          </div>
          <div className="mt-3 pl-11">
            <input
              type="range"
              min={0}
              max={T_MAX}
              step={0.1}
              value={t}
              onChange={(event) => {
                taken.current = true;
                setT(Number(event.target.value));
              }}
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
          <div data-spot className="flex flex-1 flex-col justify-between rounded-2xl border border-line bg-surface p-6">
            <p className="text-[15px] text-ink-2">Held by one line of code</p>
            <p className="mt-6 text-[clamp(3rem,2rem+3vw,4.75rem)] leading-none font-medium tracking-[-0.05em] tabular-nums">
              {Math.round(retained[1])}
              <span className="ml-2 text-xl tracking-[-0.02em] text-ink-2">MiB</span>
            </p>
            <p className="mt-8 text-sm leading-relaxed text-ink-3">
              Recorded on an Apple M1, PyTorch 2.15 on MPS, without{" "}
              <code className="font-mono text-[13px]">torch.no_grad()</code>. Not a benchmark.
            </p>
          </div>
        </div>
      </div>

      <ul className="mt-5 grid gap-5 lg:grid-cols-12">
        {CAPABILITIES.map(({ title, detail, Art, span, art }, i) => (
          <li
            key={title}
            data-spot
            data-fade={(i % 2) * 0.1}
            className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-8 ${span}`}
          >
            <h3 className="text-xl font-medium tracking-[-0.025em]">{title}</h3>
            <p className="mt-1 text-ink-2">{detail}</p>
            <div className={art}>
              <Art />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-10">
        <DocLink href={`${DOCS_BASE}/usage.html`}>Training usage guide</DocLink>
      </p>
    </Section>
  );
}
