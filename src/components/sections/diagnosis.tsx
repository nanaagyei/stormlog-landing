"use client";

import { Tabs } from "radix-ui";
import { Check, CircleHelp } from "lucide-react";
import { ExpandImage } from "@/components/ui/expandable-image";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { INFER_DIAGNOSE } from "@/data/shots";
import { DOCS_BASE } from "@/data/navigation";

/* Every number here is from the recorded vLLM run in docs/benchmarks/readme-media.json. */
const MEASURES = [
  { name: "scheduler_wait", effect: 3694.2, low: 2516.4, high: 4746.3 },
  { name: "TTFT", effect: 3694.2, low: 2521.6, high: 4749.2 },
];
const COMPETITORS: [name: string, ruledOut: boolean, why: string][] = [
  ["engine_stall", true, "0 engine stalls"],
  ["scheduler_paused", true, "no pause transition"],
  ["blocked_waiting", true, "no structured output or streaming input"],
  ["engine_ingress", true, "excess of -0.3 ms"],
  ["kv_preemption_pressure", true, "no allocation preemption held the queue"],
  ["host_stall", true, "excess of 1.2 ms at the API server"],
  ["client_admission", false, "13 requests were held at the client"],
];
const RECORDS = [
  "infer.jsonl:1707  infer.request/replay_in512_out128_measured_477",
  "infer.jsonl:1701  infer.request/replay_in512_out128_measured_474",
  "infer.jsonl:1703  infer.request/replay_in512_out128_measured_475",
  "infer.jsonl:1705  infer.request/replay_in512_out128_measured_476",
];
const STEPS = [
  { value: "change", title: "What changed", detail: "Compare the slow window with a reference window." },
  { value: "rivals", title: "What else could explain it", detail: "Check competing mechanisms against the trace." },
  { value: "test", title: "How to test it", detail: "Propose a rerun with a predicted result." },
  { value: "records", title: "Where it came from", detail: "Point at the records behind the finding." },
];

const SCALE = 5000;

function Change() {
  return (
    <div>
      <p className="text-ink-2">Increase over the reference window, with 95% confidence interval</p>
      <div className="mt-8 space-y-8">
        {MEASURES.map((m) => (
          <div key={m.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 font-mono text-sm">
              <span>{m.name}</span>
              <span className="tabular-nums">
                +{m.effect.toLocaleString("en-US")} ms{" "}
                <span className="text-ink-3">
                  ({m.low.toLocaleString("en-US")} to {m.high.toLocaleString("en-US")})
                </span>
              </span>
            </div>
            <div aria-hidden="true" className="relative mt-3 h-5 border-l border-line-strong">
              <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
              <span
                className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-xs bg-warning/45"
                style={{ left: `${(m.low / SCALE) * 100}%`, width: `${((m.high - m.low) / SCALE) * 100}%` }}
              />
              <span
                className="absolute top-0 h-full w-[3px] -translate-x-1/2 rounded-xs bg-warning"
                style={{ left: `${(m.effect / SCALE) * 100}%` }}
              />
            </div>
          </div>
        ))}
        <div aria-hidden="true" className="flex justify-between font-mono text-[11px] text-ink-3">
          <span>0 ms</span>
          <span>5,000 ms</span>
        </div>
      </div>
      <p className="mt-6 leading-relaxed text-ink-2">
        92% of the slow requests waited mostly through steps at capacity. All 2,539 steps scheduled
        while requests waited ran full.
      </p>
    </div>
  );
}

function Rivals() {
  return (
    <ul className="space-y-3.5">
      {COMPETITORS.map(([name, ruledOut, why]) => (
        <li key={name} className="grid grid-cols-[20px_1fr] gap-x-3 sm:grid-cols-[20px_14rem_1fr]">
          {ruledOut ? (
            <Check aria-hidden="true" className="mt-0.5 size-[18px] text-ink-3" />
          ) : (
            <CircleHelp aria-hidden="true" className="mt-0.5 size-[18px] text-warning" />
          )}
          <span className="font-mono text-sm leading-6">{name}</span>
          <span className="col-start-2 text-[15px] text-ink-2 sm:col-start-3">
            <span className={ruledOut ? "text-ink-3" : "text-warning"}>
              {ruledOut ? "Ruled out: " : "Not ruled out: "}
            </span>
            {why}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Test() {
  return (
    <dl className="max-w-[46ch] space-y-6">
      <div>
        <dt className="text-sm text-ink-3">Experiment</dt>
        <dd className="mt-1 text-lg leading-relaxed">
          Rerun at a lower offered load, or with a larger{" "}
          <code className="font-mono text-base">max_num_seqs</code>, using the same seed.
        </dd>
      </div>
      <div>
        <dt className="text-sm text-ink-3">Expected if the diagnosis holds</dt>
        <dd className="mt-1 text-lg leading-relaxed">
          Median <code className="font-mono text-base">scheduler_wait</code> falls by at least
          2,516.4 ms.
        </dd>
      </div>
      <div>
        <dt className="text-sm text-ink-3">Confidence</dt>
        <dd className="mt-1 text-lg leading-relaxed">Medium. Condition high, contribution medium.</dd>
      </div>
    </dl>
  );
}

function Records() {
  return (
    <div>
      <pre tabIndex={0} aria-label="Record pointers" className="overflow-x-auto font-mono text-[13px] leading-7 text-ink-2">
        {RECORDS.join("\n")}
      </pre>
      <p className="mt-6 max-w-[54ch] leading-relaxed text-ink-2">
        Four of 47,412 supporting records. Add{" "}
        <code className="font-mono text-sm text-ink">--inspect --all</code> to list every one.
      </p>
    </div>
  );
}

const PANELS: Record<string, () => React.JSX.Element> = { change: Change, rivals: Rivals, test: Test, records: Records };

export function Diagnosis() {
  return (
    <Section id="diagnosis" divided={false} className="pt-0 lg:pt-4">
      <SectionHeading id="diagnosis" title="Investigate why performance changed.">
        <code className="font-mono text-[0.94em] text-ink">stormlog infer diagnose</code> looks for
        slow windows and reports what the evidence supports. A finding lists the explanations it
        could not exclude, so you know how far to trust it.
      </SectionHeading>

      <Tabs.Root defaultValue="change" orientation="vertical" className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="mb-4 text-[15px] leading-relaxed text-ink-2">
            <span className="font-mono text-sm text-warning">queue_saturation</span> at the
            scheduler. Requests waited to be scheduled while the engine was full.
          </p>
          <Tabs.List aria-label="Reading a finding" className="flex flex-col gap-1">
            {STEPS.map((step) => (
              <Tabs.Trigger
                key={step.value}
                value={step.value}
                className="press rounded-xl px-4 py-3.5 text-left text-ink-2 hover:bg-surface data-[state=active]:bg-elevated data-[state=active]:text-ink"
              >
                <span className="block font-medium">{step.title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-ink-2">{step.detail}</span>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </div>
        <div className="grid min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8 lg:col-span-8">
          {/* Panels share one grid cell, so switching never changes the height. */}
          {STEPS.map(({ value }) => {
            const Panel = PANELS[value];
            return (
              <Tabs.Content
                key={value}
                value={value}
                forceMount
                className="view-in col-start-1 row-start-1 min-w-0 data-[state=inactive]:invisible"
              >
                <Panel />
              </Tabs.Content>
            );
          })}
        </div>
      </Tabs.Root>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-ink-3">
        <p className="max-w-[76ch] leading-relaxed">
          From a recorded run: vLLM 0.30.0, Qwen3-0.6B, NVIDIA L4, 601 requests, 25 per second for
          12 seconds. Scheduler evidence needs the vLLM execution hook.
        </p>
        <ExpandImage shot={INFER_DIAGNOSE} label="Full stormlog infer diagnose output" />
      </div>
      <p className="mt-4">
        <DocLink href={`${DOCS_BASE}/inference_diagnosis.html`}>What diagnosis can and cannot assess</DocLink>
      </p>
    </Section>
  );
}
