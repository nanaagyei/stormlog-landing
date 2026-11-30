import type { Shot } from "@/components/ui/expandable-image";

const tui = (name: string, alt: string, height = 2248): Shot => ({
  src: `/images/tui-${name}-current.png`,
  width: 3452,
  height,
  chrome: 84,
  alt,
});

/** Copied from docs/ in the upstream repository. */
export const DIAGNOSTICS = tui(
  "diagnostics",
  "Stormlog terminal UI, Diagnostics tab: rank table, memory timeline with large-allocation markers, and the earliest warning attributed to epoch 1 / train.",
  2540
);

export const INFER_DIAGNOSE: Shot = {
  src: "/images/infer-diagnose-current.png",
  width: 2964,
  height: 1808,
  chrome: 80,
  alt: "Output of stormlog infer diagnose: a queue_saturation warning with confidence intervals, competing mechanisms ruled out, and record pointers.",
};

export const TUI_VIEWS: { value: string; label: string; shot: Shot; caption: string }[] = [
  {
    value: "monitoring",
    label: "Monitoring",
    shot: tui("monitoring", "Monitoring tab tracking cuda:0 live, with thresholds, export buttons, current metrics and an allocation log."),
    caption: "Start live tracking, set warning and critical thresholds, and export the session as CSV or JSON.",
  },
  {
    value: "diagnostics",
    label: "Diagnostics",
    shot: DIAGNOSTICS,
    caption: "Compare ranks from a live session or saved artifacts, and read the earliest and most severe indicators.",
  },
  {
    value: "visualizations",
    label: "Visualizations",
    shot: tui("visualizations", "Visualizations tab with allocated and reserved memory timelines."),
    caption: "Redraw the tracked timeline, or save it as a PNG or an interactive HTML plot.",
  },
  {
    value: "pytorch",
    label: "PyTorch",
    shot: tui("pytorch", "PyTorch tab listing recorded train and evaluate profiles with peak memory and duration."),
    caption: "Device memory as PyTorch reports it, with each profile recorded in this process.",
  },
  {
    value: "mlx",
    label: "MLX",
    shot: tui("mlx", "MLX tab on an Apple M1 Pro showing runtime information and one recorded profile."),
    caption: "The Apple Silicon allocator, recorded samples, and saved MLX artifacts.",
  },
  {
    value: "cli-actions",
    label: "CLI & Actions",
    shot: tui("cli-actions", "CLI and Actions tab showing ResNet-18 training output for six epochs."),
    caption: "Run gpumemprof, tfmemprof and sample workloads, and read their output in place.",
  },
  {
    value: "overview",
    label: "Overview",
    shot: tui("overview", "Overview tab with platform, GPU and first-command information."),
    caption: "Platform and GPU details, the first commands to run, and the keyboard shortcuts.",
  },
];
