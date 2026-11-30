import { Section, SectionHeading } from "@/components/ui/section";
import { DOCS_BASE } from "@/data/navigation";

const GROUPS = [
  {
    title: "Files you keep",
    items: [
      ["Telemetry", "JSON or CSV event streams, queryable with stormlog query"],
      ["Inference runs", "JSONL with every request and its context"],
      ["Diagnose bundles", "A directory with a versioned report.json and fixed exit codes"],
      ["Plots", "PNG or interactive HTML timelines"],
    ],
    href: `${DOCS_BASE}/report_contract.html`,
    link: "Report contract",
  },
  {
    title: "Systems you already run",
    items: [
      ["Prometheus", "Scrape a profile while it runs, or write textfile metrics"],
      ["OpenTelemetry", "Send request spans to an OTLP collector or a file"],
      ["W&B and MLflow", "Log memory profiles beside training results"],
      ["CI", "Exit 0 passes, 3 reports findings, 4 fails a gate"],
    ],
    href: `${DOCS_BASE}/inference_export.html`,
    link: "Metrics and trace export",
  },
];

export function Integrations() {
  return (
    <Section id="integrations" divided={false} className="pt-0 lg:pt-4">
      <SectionHeading id="integrations" title="Take the results wherever you review them." />
      <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <h3 className="border-b border-line pb-4 text-lg font-medium">{group.title}</h3>
            <dl className="mt-5 space-y-4">
              {group.items.map(([term, detail]) => (
                <div key={term} className="grid gap-x-6 sm:grid-cols-[9.5rem_1fr]">
                  <dt>{term}</dt>
                  <dd className="text-ink-2">{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6">
              <a href={group.href} target="_blank" rel="noopener noreferrer" className="text-link text-[15px]">
                {group.link}
              </a>
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
