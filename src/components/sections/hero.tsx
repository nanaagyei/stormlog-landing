"use client";

import Image from "next/image";
import { useState } from "react";
import { button } from "@/components/ui/button";
import { CommandLine } from "@/components/ui/code";
import { ExpandImage } from "@/components/ui/expandable-image";
import RubberSegment from "@/components/ui/rubber-segment";
import { DIAGNOSTICS, INFER_DIAGNOSE } from "@/data/shots";
import { EXTERNAL_LINKS } from "@/data/navigation";
import { cn } from "@/lib/utils";

const VIEWS = {
  training: {
    shot: DIAGNOSTICS,
    title: "Training diagnostics in the terminal UI",
    caption: "ResNet-18 on CIFAR-10, NVIDIA L4. The first warning falls in epoch 1 / train.",
    // The rank table and timeline are the part worth reading on a phone.
    crop: "max-sm:top-[-206px]",
  },
  inference: {
    shot: INFER_DIAGNOSE,
    title: "Inference diagnosis on the command line",
    caption: "vLLM 0.30.0 serving Qwen3-0.6B on an NVIDIA L4, overloaded for 12 seconds.",
    crop: "",
  },
};
type View = keyof typeof VIEWS;

export function Hero() {
  const [view, setView] = useState<View>("training");
  const current = VIEWS[view];
  // The second capture loads once the figure is touched, not with the page.
  const [warm, setWarm] = useState(false);
  const warmUp = () => setWarm(true);

  return (
    <section id="overview" aria-labelledby="overview-title">
      <div className="shell pt-14 pb-20 sm:pt-20 lg:pb-28">
        <div className="grid gap-x-12 gap-y-7 lg:grid-cols-12 lg:items-start">
          <h1
            id="overview-title"
            className="max-w-[12ch] text-[clamp(2.75rem,1.6rem+4.4vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.042em] lg:col-span-7"
          >
            Profile ML training and inference.
          </h1>
          <div className="lg:col-span-5 lg:pt-3">
            <p className="max-w-[46ch] text-lg leading-relaxed text-ink-2">
              Stormlog records memory while you train and latency while you serve, then helps you
              analyze, compare and diagnose the runs.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
              <a href="#quickstart" className={button()}>
                Start profiling
              </a>
              <a
                href={EXTERNAL_LINKS.docs}
                target="_blank"
                rel="noopener noreferrer"
                className={button({ variant: "secondary" })}
              >
                Read the docs
              </a>
              <CommandLine command="pip install stormlog" className="max-sm:w-full" />
            </div>
          </div>
        </div>

        <figure
          onPointerEnter={warmUp}
          onFocus={warmUp}
          className="mt-12 rounded-2xl border border-line bg-surface p-2 lg:mt-14">
          <div className="flex items-center justify-between gap-3 pb-2">
            <RubberSegment
              aria-label="Product view"
              items={[
                { value: "training", label: "Training" },
                { value: "inference", label: "Inference" },
              ]}
              value={view}
              onChange={(next) => setView(next as View)}
              size="lg"
            />
            <ExpandImage shot={current.shot} label={current.title} />
          </div>
          <div className="@container relative h-[400px] overflow-hidden rounded-lg bg-[#1e1e1e] sm:aspect-[16/10] sm:h-auto lg:aspect-[16/9]">
            {(Object.keys(VIEWS) as View[])
              .filter((key) => key === "training" || warm || key === view)
              .map((key) => (
              <Image
                key={key}
                src={VIEWS[key].shot.src}
                alt={key === view ? VIEWS[key].shot.alt : ""}
                aria-hidden={key !== view}
                width={VIEWS[key].shot.width}
                height={VIEWS[key].shot.height}
                preload={key === "training"}
                fetchPriority={key === "training" ? "high" : undefined}
                sizes="(min-width: 1296px) 1216px, (min-width: 640px) 94vw, 600px"
                style={{ marginTop: `calc(${VIEWS[key].shot.chrome / VIEWS[key].shot.width} * -1 * var(--w))` }}
                className={cn(
                  "[--w:860px] sm:[--w:100cqw] absolute top-0 left-0 h-auto w-[860px] max-w-none transition-opacity duration-300 ease-out sm:w-full",
                  VIEWS[key].crop,
                  key === view ? "opacity-100" : "opacity-0"
                )}
              />
            ))}
          </div>
          <figcaption aria-live="polite" className="px-2 pt-3 pb-1 text-sm text-ink-2">
            {current.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
