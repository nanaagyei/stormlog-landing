"use client";

import { Tabs } from "radix-ui";
import { CodeBlock } from "@/components/ui/code";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { DOCS_BASE } from "@/data/navigation";

const TABS = [
  {
    value: "training",
    label: "Training",
    install: 'pip install "stormlog[torch]"',
    code: `gpumemprof info
gpumemprof track --duration 30 --interval 0.5 --output track.json --format json
gpumemprof analyze track.json --format txt --output analysis.txt
gpumemprof diagnose --duration 0 --output diag/`,
    note: "TensorFlow, JAX and MLX have their own commands: tfmemprof, jaxmemprof and mlxmemprof.",
    href: `${DOCS_BASE}/cli.html`,
    link: "CLI reference",
  },
  {
    value: "inference",
    label: "Inference",
    install: "pip install stormlog",
    code: `stormlog infer profile \\
  --base-url http://localhost:8000/v1 --model Qwen/Qwen2.5-7B-Instruct \\
  --concurrency 1,8,32 --duration 60 --slo ttft:500 --vllm-metrics \\
  --output run.jsonl
stormlog infer analyze run.jsonl
stormlog infer diagnose run.jsonl`,
    note: "Drop --vllm-metrics when the server is not vLLM.",
    href: `${DOCS_BASE}/inference.html`,
    link: "Inference guide",
  },
  {
    value: "tui",
    label: "Terminal UI",
    install: 'pip install "stormlog[tui,torch]"',
    code: `stormlog

# Apple Silicon, with stormlog[mlx,tui] installed
stormlog tui --framework mlx`,
    note: "Press r to refresh, f to focus the log and q to quit.",
    href: `${DOCS_BASE}/tui.html`,
    link: "Terminal UI guide",
  },
  {
    value: "python",
    label: "Python",
    install: 'pip install "stormlog[torch]"',
    code: `from stormlog import MemoryTracker

tracker = MemoryTracker(sampling_interval=0.5, enable_alerts=True)
tracker.start_tracking()
with tracker.phase("epoch 1"):
    train_one_epoch()  # your code
tracker.stop_tracking()
tracker.export_events("track.json", format="json")`,
    note: "MemoryTracker covers CUDA, ROCm and Apple MPS. GPUMemoryProfiler adds per-function profiles on CUDA and ROCm.",
    href: `${DOCS_BASE}/api.html`,
    link: "Python API",
  },
];

export function Quickstart() {
  return (
    <Section id="quickstart">
      <SectionHeading id="quickstart" title="Record your first run.">
        Stormlog needs Python 3.10 or newer. Pick the part you want to try.
      </SectionHeading>
      <Tabs.Root defaultValue="training" className="mt-10">
        <Tabs.List aria-label="Quickstart" className="scroll-thin flex gap-6 overflow-x-auto border-b border-line">
          {TABS.map((tab) => (
            <Tabs.Trigger
              key={tab.value}
              value={tab.value}
              className="-mb-px h-12 shrink-0 border-b-2 border-transparent text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink focus-visible:-outline-offset-2 data-[state=active]:border-ink data-[state=active]:text-ink"
            >
              {tab.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <div className="mt-6 grid">
          {TABS.map((tab) => (
            <Tabs.Content
              key={tab.value}
              value={tab.value}
              forceMount
              className="col-start-1 row-start-1 grid min-w-0 content-start gap-4 data-[state=inactive]:invisible lg:grid-cols-12 lg:gap-6"
            >
              <div className="min-w-0 lg:col-span-5">
                <CodeBlock label="Install" code={tab.install} />
                <p className="mt-5 max-w-[46ch] leading-relaxed text-ink-2">{tab.note}</p>
                <p className="mt-4">
                  <DocLink href={tab.href}>{tab.link}</DocLink>
                </p>
              </div>
              <CodeBlock className="lg:col-span-7" label="Run" code={tab.code} />
            </Tabs.Content>
          ))}
        </div>
      </Tabs.Root>
    </Section>
  );
}
