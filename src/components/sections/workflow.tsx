import { StormlogMark } from "@/components/ui/stormlog-mark";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { DOCS_BASE } from "@/data/navigation";

const SOURCES = [
  ["Training", "PyTorch, TensorFlow, JAX, MLX", "gpumemprof track"],
  ["Inference", "vLLM, MLX-LM, MLX-Audio, any OpenAI-compatible server", "stormlog infer profile"],
];
const USES = [
  ["Explore", "Terminal UI, query, plots"],
  ["Diagnose", "Findings with evidence"],
  ["Compare", "Gates and exit codes"],
  ["Export", "Prometheus, OpenTelemetry"],
  ["Log", "W&B, MLflow"],
];
const IN = ["M0 130C150 130 120 260 270 260", "M0 390C150 390 120 260 270 260"];
const OUT = [52, 156, 260, 364, 468].map((y) => `M0 260C150 260 110 ${y} 270 ${y}`);

/** Lines draw with the scroll on wide screens; below lg the same list reads downward. */
export function Workflow() {
  const strand = { fill: "none", pathLength: 1 };
  return (
    <Section id="workflow" light>
      <SectionHeading id="workflow" title="Capture once. Use it everywhere." />
      <div data-draw className="mt-16 grid lg:h-[520px] lg:grid-cols-[1.25fr_1fr_auto_1fr_1.15fr]">
        <ul className="grid gap-5 lg:block lg:gap-0">
          {SOURCES.map(([title, detail, command]) => (
            <li key={title} className="lg:flex lg:h-1/2 lg:items-center">
              <div data-spot className="w-full rounded-2xl border border-line bg-surface p-6">
                <h3 className="text-xl font-medium tracking-[-0.025em]">{title}</h3>
                <p className="mt-1 text-[15px] text-ink-2">{detail}</p>
                <code className="mt-5 block font-mono text-[13px] text-brand">{command}</code>
              </div>
            </li>
          ))}
        </ul>
        <svg viewBox="0 0 270 520" preserveAspectRatio="none" aria-hidden="true" className="hidden size-full lg:block">
          {IN.map((d) => (
            <g key={d}>
              <path {...strand} d={d} stroke="var(--color-line-strong)" />
              <path {...strand} data-line d={d} stroke="var(--color-brand)" strokeWidth="2" />
            </g>
          ))}
        </svg>
        <span aria-hidden="true" className="mx-auto h-10 w-px bg-line-strong lg:hidden" />
        <div data-mark className="mx-auto flex flex-col items-center justify-center text-center">
          <div className="grid size-28 place-items-center rounded-2xl border border-brand/50 bg-elevated shadow-[0_0_90px_-10px_rgb(64_197_137/0.35)] lg:size-32">
            <StormlogMark className="size-14 lg:size-16" />
          </div>
          <p className="mt-4 font-medium">One artifact</p>
        </div>
        <span aria-hidden="true" className="mx-auto mt-4 h-10 w-px bg-line-strong lg:hidden" />
        <svg viewBox="0 0 270 520" preserveAspectRatio="none" aria-hidden="true" className="hidden size-full lg:block">
          {OUT.map((d) => (
            <g key={d}>
              <path {...strand} d={d} stroke="var(--color-line-strong)" />
              <path {...strand} data-line d={d} stroke="var(--color-brand)" strokeWidth="2" />
            </g>
          ))}
        </svg>
        <ul>
          {USES.map(([title, detail]) => (
            <li key={title} className="flex items-center border-b border-line py-4 last:border-0 lg:h-1/5 lg:border-0 lg:py-0 lg:pl-4">
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">{title}</h3>
                <p className="text-[15px] text-ink-2">{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-10">
        <DocLink href={`${DOCS_BASE}/compatibility_matrix.html`}>Compatibility matrix</DocLink>
      </p>
    </Section>
  );
}
