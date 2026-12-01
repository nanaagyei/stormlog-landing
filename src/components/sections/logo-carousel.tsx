"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

/** [name, logo in /images/logos, width / height]. MLX's own mark is its name, so it stands alone. */
const ROWS: [name: string, logo: string, ratio?: number][][] = [
  [
    ["PyTorch", "pytorch.svg"],
    ["TensorFlow", "tensorflow.svg"],
    ["JAX", "jax.svg", 1.73],
    ["MLX", "mlx.webp", 2.95],
    ["CUDA", "nvidia.svg"],
    ["ROCm", "amd.svg", 4],
    ["Apple Silicon", "apple.svg"],
  ],
  [
    ["vLLM", "vllm.svg"],
    ["oMLX", "omlx.svg"],
    ["OpenAI-compatible", "openai.svg"],
    ["Prometheus", "prometheus.svg"],
    ["OpenTelemetry", "opentelemetry.svg"],
    ["W&B", "weightsandbiases.svg"],
    ["MLflow", "mlflow.svg"],
  ],
];

// The second copy only fills the seam. Each is at least a screen wide, so a logo is not shown twice at once.
const COPIES = [0, 1];

export function LogoCarousel() {
  const [paused, setPaused] = useState(false);
  return (
    <div role="group" aria-label="Works with" className="logos relative mt-24 lg:mt-36" data-paused={paused}>
      <div className="logos-view space-y-6 lg:space-y-10">
        {ROWS.map((row, r) => (
          <div key={r} className="logos-track" data-reverse={r === 1}>
            {COPIES.map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy > 0}
                className="logos-row flex shrink-0 items-center justify-around text-[clamp(1.75rem,1rem+2.4vw,3.25rem)] leading-tight font-medium tracking-[-0.04em] whitespace-nowrap"
              >
                {row.map(([name, logo, ratio = 1]) => (
                  <li key={name} className="flex items-center gap-[0.35em] pr-12 lg:pr-20">
                    {/* Small static files: the image optimizer has nothing to add. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/images/logos/${logo}`}
                      alt={name === "MLX" ? "MLX" : ""}
                      fetchPriority="low"
                      decoding="async"
                      width={Math.round(48 * ratio)}
                      height={48}
                      className={`w-auto ${ratio > 3 ? "h-[0.42em]" : ratio > 2 ? "h-[0.72em]" : "h-[0.86em]"}`}
                    />
                    {name === "MLX" ? null : name}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
      <div className="shell mt-6 flex justify-end motion-reduce:hidden">
        <button
          type="button"
          aria-pressed={paused}
          aria-label="Pause logo carousel"
          onClick={() => setPaused(!paused)}
          className="press grid size-11 place-items-center rounded-lg text-ink-3 hover:bg-elevated hover:text-ink"
        >
          {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
        </button>
      </div>
    </div>
  );
}
