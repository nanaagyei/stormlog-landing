import { Words } from "@/components/ui/section";

const ROWS = [
  ["PyTorch", "TensorFlow", "JAX", "MLX", "CUDA", "ROCm", "Apple Silicon"],
  ["vLLM", "MLX-LM", "oMLX", "MLX-Audio", "OpenAI-compatible", "Prometheus", "OpenTelemetry"],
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
      <div className="mt-24 space-y-2 lg:mt-36">
        {ROWS.map((row, i) => (
          <ul
            key={i}
            data-drift={i === 0 ? "-9" : "9"}
            className="flex w-max gap-x-10 pl-5 text-[clamp(1.75rem,1rem+3vw,3.75rem)] leading-tight font-medium tracking-[-0.04em] whitespace-nowrap text-ink-3 lg:gap-x-16"
            style={{ marginLeft: i === 0 ? "-6%" : "-14%" }}
          >
            {row.map((name) => (
              <li key={name} className="transition-colors duration-300 hover:text-brand">
                {name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
