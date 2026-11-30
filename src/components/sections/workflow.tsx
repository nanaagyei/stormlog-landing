"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { RotateCcw } from "lucide-react";
import RubberSegment from "@/components/ui/rubber-segment";
import { Section, SectionHeading } from "@/components/ui/section";

// GSAP loads on the first trace, not with the page.
const WorkflowTrace = dynamic(() => import("@/components/sections/workflow-trace"), { ssr: false });

const LANES = {
  training: [
    { title: "Workload", lines: ["PyTorch, TensorFlow,", "JAX or MLX process"] },
    { title: "Instrumentation", lines: ["gpumemprof track", "MemoryTracker()"] },
    { title: "Artifact", lines: ["track.json", "diag/"] },
    { title: "Next step", lines: ["analyze, diagnose", "query, TUI, export"] },
  ],
  inference: [
    { title: "Workload", lines: ["vLLM, MLX-LM or any", "OpenAI-compatible server"] },
    { title: "Instrumentation", lines: ["stormlog infer profile", "vLLM execution hook"] },
    { title: "Artifact", lines: ["run.jsonl", "every request, kept"] },
    { title: "Next step", lines: ["analyze, diagnose", "compare, export"] },
  ],
};
type Lane = keyof typeof LANES;

export function Workflow() {
  const [lane, setLane] = useState<Lane>("training");
  const [run, setRun] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  return (
    <Section id="workflow" divided={false} className="pt-0 lg:pt-4">
      <SectionHeading id="workflow" title="Every step works from a saved artifact.">
        Capture once. The file holds what later commands need, so analysis can happen on another
        machine, in CI, or weeks after the process ended. There is no server to run and nothing is
        uploaded.
      </SectionHeading>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <RubberSegment
          aria-label="Workflow"
          items={[
            { value: "training", label: "Training" },
            { value: "inference", label: "Inference" },
          ]}
          value={lane}
          onChange={(next) => {
            setLane(next as Lane);
            setRun((n) => n + 1);
          }}
          size="lg"
        />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="press inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm text-ink-2 hover:bg-elevated hover:text-ink motion-reduce:hidden"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Trace the path
        </button>
      </div>

      <div ref={root} className="mt-6">
        {run > 0 ? <WorkflowTrace scope={root} run={run} /> : null}
        <ol className="grid lg:grid-cols-[1fr_40px_1fr_40px_1fr_40px_1fr]">
          {LANES[lane].flatMap((node, i, all) => {
            const item = (
              <li
                key={node.title}
                data-node
                className="min-h-[132px] rounded-xl border border-line bg-surface p-5"
              >
                <h3 className="font-medium">{node.title}</h3>
                <p className="mt-3 font-mono text-[13px] leading-6 text-ink-2">
                  {node.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </li>
            );
            if (i === all.length - 1) return [item];
            return [
              item,
              <li key={`${node.title}-link`} aria-hidden="true" className="grid place-items-center">
                <span
                  data-link
                  className="h-6 w-px origin-top bg-ink-3 lg:h-px lg:w-full lg:origin-left"
                />
              </li>,
            ];
          })}
        </ol>
      </div>
    </Section>
  );
}
