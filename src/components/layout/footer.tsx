import Link from "next/link";
import { StormlogMark } from "@/components/ui/stormlog-mark";
import { DOCS_BASE, EXTERNAL_LINKS } from "@/data/navigation";

const COLUMNS = [
  {
    title: "Product",
    links: [
      ["Training", "/#training"],
      ["Inference", "/#inference"],
      ["Diagnosis", "/#diagnosis"],
      ["Terminal UI", "/#tui"],
      ["Releases", "/#whats-new"],
    ],
  },
  {
    title: "Learn",
    links: [
      ["Documentation", EXTERNAL_LINKS.docs],
      ["Cookbook", `${DOCS_BASE}/cookbook/index.html`],
      ["CLI reference", `${DOCS_BASE}/cli.html`],
      ["Blog", "/blogs"],
    ],
  },
  {
    title: "Project",
    links: [
      ["GitHub", EXTERNAL_LINKS.github],
      ["PyPI", EXTERNAL_LINKS.pypi],
      ["Issues", EXTERNAL_LINKS.issues],
      ["Discussions", EXTERNAL_LINKS.discussions],
      ["MIT license", EXTERNAL_LINKS.license],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="shell grid grid-cols-2 gap-10 py-12 sm:grid-cols-3 lg:grid-cols-12 lg:py-14">
        <div className="col-span-2 sm:col-span-3 lg:col-span-5">
          <p className="flex items-center gap-2.5 font-medium">
            <StormlogMark className="size-[22px]" />
            Stormlog
          </p>
          <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-ink-3">
            Memory and performance profiling for ML training and inference. Maintained by its
            contributors.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="lg:col-span-2">
            <h2 className="text-sm text-ink-3">{column.title}</h2>
            <ul className="mt-2">
              {column.links.map(([label, href]) => {
                const external = href.startsWith("http");
                return (
                  <li key={label}>
                    <Link
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex min-h-9 items-center text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink"
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
