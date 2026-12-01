import Link from "next/link";
import { BarWord } from "@/components/art/bar-word";
import { StormlogMark } from "@/components/ui/stormlog-mark";
import { CookieSettings } from "@/components/layout/cookie-consent";
import { LEGAL_PAGES } from "@/data/legal";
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
    <footer className="relative overflow-clip border-t border-line bg-canvas">
      <div className="shell grid grid-cols-2 gap-10 pt-16 pb-10 sm:grid-cols-3 lg:grid-cols-12 lg:pt-20">
        <div className="col-span-2 sm:col-span-3 lg:col-span-6">
          <StormlogMark className="size-9" />
          <p className="mt-6 max-w-[22ch] text-2xl leading-snug font-medium tracking-[-0.03em]">
            Memory and performance profiling for ML training and inference.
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
      <div className="shell pb-6">
        <nav aria-label="Legal" className="mb-4">
          <ul className="flex flex-wrap gap-x-6">
            {LEGAL_PAGES.map(({ slug, title }) => (
              <li key={slug}>
                <Link
                  href={`/legal/${slug}`}
                  className="inline-flex min-h-9 items-center text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink"
                >
                  {title}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettings className="inline-flex min-h-9 items-center text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink" />
            </li>
          </ul>
        </nav>
        <p className="mb-8 max-w-[80ch] text-sm leading-relaxed text-ink-3">
          Third-party names and logos are trademarks of their respective owners. Their use does not imply affiliation or
          endorsement.
        </p>
        <BarWord text="Stormlog" className="block h-[clamp(110px,25vw,330px)] w-full font-sans" />
      </div>
    </footer>
  );
}
