"use client";

import Image from "next/image";
import { useState } from "react";
import { ExpandImage } from "@/components/ui/expandable-image";
import RubberSegment from "@/components/ui/rubber-segment";
import { DIAGNOSTICS, INFER_DIAGNOSE } from "@/data/shots";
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

export function ProductFrame() {
  const [view, setView] = useState<View>("training");
  const current = VIEWS[view];
  // The second capture loads once the figure is touched, not with the page.
  const [warm, setWarm] = useState(false);
  const warmUp = () => setWarm(true);

  return (
    <section aria-label="Stormlog in the terminal" className="relative z-10 overflow-x-clip pb-24 lg:pb-36">
      <div className="shell">
        <div data-lay>
        <div data-tilt="3">
        <figure
          data-spot
          onPointerEnter={warmUp}
          onFocus={warmUp}
          className="rounded-2xl border border-line-strong/60 bg-surface p-2 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]">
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
        </div>
      </div>
    </section>
  );
}
