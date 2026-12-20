"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Choice, FigureFrame } from "./frame";

type Work = "code" | "server";
type Look = "inline" | "script" | "live";

interface Route {
  tool: string;
  why: string;
  command: string;
  next: { label: string; href: string };
}

// Every command here is checked against the 0.4.4 docs (usage.md, cli.md, tui.md, incident_capture.md).
const ROUTES: Record<Work, Record<Look, Route>> = {
  code: {
    inline: {
      tool: "Python API: MemoryTracker",
      why: "Allocator numbers belong to the process that records them, so tracking inside your own code sees exactly what your step allocates.",
      command: `from stormlog import MemoryTracker

tracker = MemoryTracker(sampling_interval=0.5)
tracker.start_tracking()
train_one_epoch()            # your code
tracker.stop_tracking()
tracker.export_events("track.json", format="json")`,
      next: { label: "Analyze it with gpumemprof analyze", href: "#save-a-capture-with-the-python-api" },
    },
    script: {
      tool: "CLI: gpumemprof",
      why: "No code changes. Good for a first look at a machine, a CI job, or anything you want to rerun with the same flags.",
      command: `gpumemprof info
gpumemprof track --duration 30 --interval 0.5 --output track.json --format json
gpumemprof analyze track.json --format txt --output analysis.txt`,
      next: { label: "Read the CLI section below", href: "#save-a-capture-from-the-cli" },
    },
    live: {
      tool: "TUI: stormlog",
      why: "Watch memory move, export the event stream, and open saved artifacts without writing code.",
      command: `pip install "stormlog[tui,torch]"
stormlog`,
      next: { label: "Read the TUI section below", href: "#save-a-capture-from-the-tui" },
    },
  },
  server: {
    inline: {
      tool: "stormlog infer profile",
      why: "An OpenAI-compatible endpoint is profiled from the client side. You send controlled traffic and save one JSONL artifact.",
      command: `stormlog infer profile \\
  --base-url http://localhost:8000/v1 \\
  --model Qwen/Qwen2.5-7B-Instruct \\
  --requests 20 \\
  --output artifacts/infer.jsonl`,
      next: { label: "Make it reproducible", href: "/blogs/reproducible-inference-profile" },
    },
    script: {
      tool: "stormlog infer profile",
      why: "Scripted load with a fixed seed and schedule, so two runs can be compared fairly.",
      command: `stormlog infer profile \\
  --base-url http://localhost:8000/v1 \\
  --model Qwen/Qwen2.5-7B-Instruct \\
  --arrival poisson --rate 4 --duration 60 --seed 7 \\
  --output artifacts/infer.jsonl`,
      next: { label: "Make it reproducible", href: "/blogs/reproducible-inference-profile" },
    },
    live: {
      tool: "stormlog infer watch",
      why: "Runs beside a vLLM server, reads only its /metrics, and saves evidence when a condition stays bad.",
      command: `stormlog infer watch --root ./watch --base-url http://127.0.0.1:8000`,
      next: { label: "Watch a vLLM server", href: "/blogs/watch-vllm-for-incidents" },
    },
  },
};

const WORK = [
  { value: "code", label: "My own Python training or eval code" },
  { value: "server", label: "An inference server" },
] as const;

const LOOK = [
  { value: "inline", label: "From inside my code" },
  { value: "script", label: "A command I can rerun" },
  { value: "live", label: "Live, in a terminal" },
] as const;

export function WorkflowPicker() {
  const [work, setWork] = useState<Work>("code");
  const [look, setLook] = useState<Look>("script");
  const route = ROUTES[work][look];
  const { status, copy } = useCopyToClipboard();

  return (
    <FigureFrame
      label="Pick an entry point"
      summary={
        <>
          Start with <span className="text-brand">{route.tool}</span>. {route.why}
        </>
      }
      caption="The two questions that decide where to start. Commands are the smallest form that saves something; the sections below explain each one."
    >
      <div className="grid gap-5">
        <Choice legend="What are you profiling?" name="wp-work" options={WORK} value={work} onChange={setWork} />
        <Choice legend="How do you want to look at it?" name="wp-look" options={LOOK} value={look} onChange={setLook} />
      </div>
      <div className="mt-6 overflow-hidden rounded-lg border border-line bg-canvas">
        <div className="flex h-10 items-center justify-between border-b border-line pr-1.5 pl-4 text-[13px] text-ink-3">
          <span>{route.tool}</span>
          <button
            type="button"
            onClick={() => copy(route.command)}
            aria-label={`Copy ${route.tool} example`}
            className="press inline-flex h-8 items-center gap-2 rounded-md px-2.5 text-ink-2 hover:bg-elevated hover:text-ink"
          >
            {status === "copied" ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
            {status === "copied" ? "Copied" : "Copy"}
          </button>
        </div>
        <pre tabIndex={0} aria-label={`${route.tool} example`} className="scroll-thin overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-ink">
          {route.command}
        </pre>
      </div>
      <a href={route.next.href} className="mt-4 inline-block text-sm text-ink underline decoration-ink-3 underline-offset-4 hover:decoration-ink">
        {route.next.label} →
      </a>
    </FigureFrame>
  );
}
