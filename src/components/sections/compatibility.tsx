const ROWS = [
  ["Training", "PyTorch, TensorFlow, JAX, MLX"],
  ["Inference", "vLLM, MLX-LM, oMLX, MLX-Audio, and any OpenAI-compatible server"],
  ["Hardware", "NVIDIA CUDA, AMD ROCm, Apple Silicon, CPU"],
  ["Interfaces", "Command line, Python API, terminal UI"],
  ["Exports", "JSON, CSV, HTML, Prometheus, OpenTelemetry, W&B, MLflow"],
] as const;

export function Compatibility() {
  return (
    <section aria-labelledby="compatibility-title" className="border-t border-line">
      <div className="shell grid gap-x-12 gap-y-8 py-14 lg:grid-cols-12 lg:py-16">
        <h2 id="compatibility-title" className="text-2xl font-medium tracking-[-0.02em] lg:col-span-4">
          Works with the stack you already run.
        </h2>
        <div className="lg:col-span-8">
          <dl>
          {ROWS.map(([term, detail]) => (
            <div key={term} className="grid gap-x-6 gap-y-0.5 py-2.5 first:pt-0 sm:grid-cols-[8.5rem_1fr]">
              <dt className="text-ink-3">{term}</dt>
              <dd className="text-ink">{detail}</dd>
            </div>
          ))}
          </dl>
          <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-ink-3">
            Coverage differs by backend. vLLM adds server metrics, an execution hook and profiler
            traces; other servers are measured from the client. The{" "}
            <a
              href="https://stormlog.readthedocs.io/en/latest/compatibility_matrix.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              compatibility matrix
            </a>{" "}
            lists what each one supports.
          </p>
        </div>
      </div>
    </section>
  );
}
