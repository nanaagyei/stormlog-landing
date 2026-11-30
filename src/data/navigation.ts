export const DOCS_BASE = "https://stormlog.readthedocs.io/en/latest";

export const EXTERNAL_LINKS = {
  github: "https://github.com/Silas-Asamoah/stormlog",
  docs: `${DOCS_BASE}/index.html`,
  pypi: "https://pypi.org/project/stormlog/",
  releases: "https://github.com/Silas-Asamoah/stormlog/releases",
  contributing: "https://github.com/Silas-Asamoah/stormlog/blob/main/CONTRIBUTING.md",
  license: "https://github.com/Silas-Asamoah/stormlog/blob/main/LICENSE",
  issues: "https://github.com/Silas-Asamoah/stormlog/issues",
  discussions: "https://github.com/Silas-Asamoah/stormlog/discussions",
} as const;

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Training", href: "/#training" },
  { label: "Inference", href: "/#inference" },
  { label: "TUI", href: "/#tui" },
  { label: "Documentation", href: EXTERNAL_LINKS.docs, external: true },
  { label: "Blog", href: "/blogs" },
  { label: "GitHub", href: EXTERNAL_LINKS.github, external: true },
];

/**
 * Current released version of the stormlog package, refreshed from PyPI at
 * build time by `scripts/sync-version.mjs`. The committed value is the offline
 * fallback.
 */
export { STORMLOG_VERSION } from "./stormlog-version";
