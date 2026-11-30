import { Words } from "@/components/ui/section";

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

/** Rows move only while the page scrolls, so nothing needs a pause control. */
export function Mission() {
  return (
    <section aria-label="What Stormlog is for" className="overflow-clip py-24 lg:py-40">
      <div className="shell">
        <p data-words className="max-w-[19ch] text-[clamp(2.125rem,1rem+4.6vw,5rem)] leading-[1.06] font-medium tracking-[-0.042em]">
          <Words text="Stormlog measures what a model does to the hardware it runs on, and keeps the evidence." />
        </p>
      </div>
      <div className="mt-24 space-y-6 lg:mt-36 lg:space-y-10">
        {ROWS.map((row, i) => (
          <ul
            key={i}
            data-drift={i === 0 ? "-9" : "9"}
            className="flex w-max items-center gap-x-12 pl-5 text-[clamp(1.75rem,1rem+2.4vw,3.25rem)] leading-tight font-medium tracking-[-0.04em] whitespace-nowrap text-ink lg:gap-x-20"
            style={{ marginLeft: i === 0 ? "-6%" : "-14%" }}
          >
            {row.map(([name, logo, ratio = 1]) => (
              <li key={name} className="flex items-center gap-[0.35em]">
                {/* Small static SVGs: the image optimizer has nothing to add. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/logos/${logo}`}
                  alt={name === "MLX" ? "MLX" : ""}
                  loading="lazy"
                  width={Math.round(48 * ratio)}
                  height={48}
                  className={ratio > 3 ? "h-[0.42em] w-auto" : ratio > 2 ? "h-[0.72em] w-auto" : "h-[0.86em] w-auto"}
                />
                {name === "MLX" ? null : name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
