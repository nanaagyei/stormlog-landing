export const BLOG_AUTHOR = "Stormlog Team";

/**
 * The five-part sequence. The articles already call themselves a series in
 * prose — post 2 points to "the next post in this series", post 4 links to it
 * directly — so this models intent that was always there, it does not invent
 * a structure. Each article still opens self-contained, so entering the series
 * at any point works.
 */
export const BLOG_SERIES = {
  id: "learn-stormlog",
  title: "Debugging GPU memory with Stormlog",
} as const;

export interface BlogSeriesRef {
  id: typeof BLOG_SERIES.id;
  /** 1-based position. */
  order: number;
}

export interface BlogRegistryEntry {
  slug: string;
  /**
   * ISO date the article entered the repository, taken from git history rather
   * than assigned by hand. Five of the six landed in the same commit, so the
   * registry order (which is series order) breaks ties.
   */
  publishedAt: string;
  articleFile: string;
  title: string;
  description: string;
  category: string;
  thumbnail: string;
  featured?: boolean;
  /** Present only on the five sequential posts; the release note has none. */
  series?: BlogSeriesRef;
  relatedSlugs: string[];
}

export const BLOG_POSTS: BlogRegistryEntry[] = [
  {
    slug: "choose-your-first-workflow",
    publishedAt: "2026-12-19",
    articleFile: "stormlog_guide_first_workflow.md",
    title: "Choose Your First Stormlog Workflow: CLI, Python API, or TUI",
    description:
      "Go from pip install stormlog to a saved capture, and pick the entry point that fits what you're profiling and how you want to look at it.",
    category: "Guide",
    thumbnail: "/images/blog/choose-your-first-workflow.webp",
    relatedSlugs: ["getting-started", "artifacts-explained"],
  },
  {
    slug: "reproducible-inference-profile",
    publishedAt: "2026-12-19",
    articleFile: "stormlog_guide_reproducible_inference.md",
    title: "Run a Reproducible Inference Profile with Stormlog",
    description:
      "Fix when requests arrive, what prompts share, and what the cache starts from, then use the workload digest to check two runs sent the same load.",
    category: "Guide",
    thumbnail: "/images/blog/reproducible-inference-profile.webp",
    relatedSlugs: ["read-an-slo-report", "jax-and-inference-profiling"],
  },
  {
    slug: "read-an-slo-report",
    publishedAt: "2026-12-19",
    articleFile: "stormlog_guide_slo_report.md",
    title: "Read a Stormlog SLO Report: Goodput, Attainment Bounds, and What p99 Hides",
    description:
      "Attach a latency SLO to an inference run, read attainment and goodput as bounds, and see how a passing percentile can hide dropped requests.",
    category: "Guide",
    thumbnail: "/images/blog/read-an-slo-report.webp",
    relatedSlugs: ["reproducible-inference-profile", "watch-vllm-for-incidents"],
  },
  {
    slug: "watch-vllm-for-incidents",
    publishedAt: "2026-12-19",
    articleFile: "stormlog_guide_infer_watch.md",
    title: "Watch a vLLM Server for Incidents with stormlog infer watch",
    description:
      "Run a watcher beside vLLM that fires only on sustained conditions and saves bounded evidence, and learn what its report can and cannot establish.",
    category: "Guide",
    thumbnail: "/images/blog/watch-vllm-for-incidents.webp",
    relatedSlugs: ["read-an-slo-report", "reproducible-inference-profile"],
  },
  {
    slug: "jax-and-inference-profiling",
    publishedAt: "2026-06-09",
    articleFile: "stormlog_jax_inference_update.md",
    title: "JAX Support Lands in Stormlog, Plus a New Inference Endpoint Profiler",
    description:
      "Stormlog now profiles JAX/XLA memory natively and ships a dedicated profiler for OpenAI-compatible inference endpoints. Here's what landed and how to use both.",
    category: "Release",
    thumbnail: "/images/infer-diagnose-current.png",
    featured: true,
    relatedSlugs: ["introducing-stormlog", "getting-started"],
  },
  {
    slug: "introducing-stormlog",
    series: { id: BLOG_SERIES.id, order: 1 },
    publishedAt: "2026-03-18",
    articleFile: "stormlog_post1_launch_post.md",
    title: "Introducing Stormlog: GPU Memory Profiling That Stays Useful After the First Crash",
    description:
      "Meet Stormlog's launch story, the workflow problem it solves, and the five-step path from live visibility to exportable debugging evidence.",
    category: "Launch",
    thumbnail: "/images/tui-overview-current.png",
    relatedSlugs: ["getting-started", "memory-leak-walkthrough"],
  },
  {
    slug: "getting-started",
    series: { id: BLOG_SERIES.id, order: 2 },
    publishedAt: "2026-03-18",
    articleFile: "stormlog_post2_setup_guide.md",
    title: "Getting Started with Stormlog: Install, Instrument, and Run Your First Profile",
    description:
      "Set up Stormlog quickly, choose between the CLI, Python API, and TUI, and understand the import paths and install options that matter first.",
    category: "Setup Guide",
    thumbnail: "/images/tui-pytorch-current.png",
    relatedSlugs: ["introducing-stormlog", "memory-leak-walkthrough"],
  },
  {
    slug: "memory-leak-walkthrough",
    series: { id: BLOG_SERIES.id, order: 3 },
    publishedAt: "2026-03-18",
    articleFile: "stormlog_post3_walkthrough_post3.md",
    title: "Catching a Real Memory Leak: A Complete Stormlog Walkthrough on Apple Silicon",
    description:
      "Follow a full reproducible leak investigation from clean baseline to OOM boundary, then compare the broken and fixed runs with artifact-backed evidence.",
    category: "Walkthrough",
    thumbnail: "/images/tui-monitoring-current.png",
    relatedSlugs: ["getting-started", "artifacts-explained"],
  },
  {
    slug: "artifacts-explained",
    series: { id: BLOG_SERIES.id, order: 4 },
    publishedAt: "2026-03-18",
    articleFile: "stormlog_post4_artifacts.md",
    title: "Understanding Stormlog Artifacts: What Gets Exported and Why It Matters",
    description:
      "Break down event streams, diagnostic bundles, visual exports, and the practical workflow teams can use to keep memory evidence reviewable after the run ends.",
    category: "Artifacts",
    thumbnail: "/images/tui-visualizations-current.png",
    relatedSlugs: ["memory-leak-walkthrough", "distributed-diagnostics"],
  },
  {
    slug: "distributed-diagnostics",
    series: { id: BLOG_SERIES.id, order: 5 },
    publishedAt: "2026-03-18",
    articleFile: "stormlog_post5_distributed.md",
    title: "Distributed Diagnostics with Stormlog: Rank-Aware Analysis for Multi-GPU Runs",
    description:
      "Explore how Stormlog embeds distributed identity, aligns cross-rank telemetry, and surfaces first-cause signals across complex training jobs.",
    category: "Distributed Diagnostics",
    thumbnail: "/images/tui-diagnostics-current.png",
    relatedSlugs: ["artifacts-explained", "memory-leak-walkthrough"],
  },
];
