# Choose Your First Stormlog Workflow: CLI, Python API, or TUI

> Written against Stormlog 0.4.4. Commands and options can change between releases, so check the [current usage guide](https://stormlog.readthedocs.io/en/latest/usage.html) when something here doesn't match your install.

Stormlog has three front doors: a command line, a Python API, and a terminal UI. They write the same kind of telemetry, so you can start in one and open the result in another. What differs is how much you have to change to get your first saved capture.

This guide gets you from `pip install stormlog` to one file on disk you can analyze, share, or reopen later. Pick the route that fits what you have right now.

## Install once

```bash
pip install stormlog
```

The core package includes the Python APIs, CPU-compatible tracking, and the `gpumemprof`, `tfmemprof`, `jaxmemprof` and `stormlog` commands. Add extras for what you use:

| You want | Install |
| --- | --- |
| PyTorch tracking (`gpumemprof track`, `MemoryTracker`) | `pip install "stormlog[torch]"` |
| The terminal UI | `pip install "stormlog[tui,torch]"` |
| PNG and HTML plot exports | `pip install "stormlog[viz]"` |

The distribution is named `stormlog`, and so are the imports: `from stormlog import MemoryTracker`. TensorFlow, JAX and MLX APIs live under `stormlog.tensorflow`, `stormlog.jax` and `stormlog.mlx`.

## Pick an entry point

Two questions decide it: what you're profiling, and how you want to look at it.

```figure
workflow-picker
```

A rule of thumb: allocator numbers (allocated and reserved memory) belong to the process that records them. If the question is "what did *my* training step allocate?", record from inside that process with the Python API. If you want a first look without touching code, start with the CLI.

## Save a capture from the CLI

The CLI is the fastest way to a file, and the easiest to rerun with the same flags in CI.

```bash
gpumemprof info
gpumemprof track --duration 30 --interval 0.5 --output track.json --format json
gpumemprof analyze track.json --format txt --output analysis.txt
```

- `info` tells you which runtime Stormlog sees: CUDA, ROCm, Apple MPS, or none. If no PyTorch GPU runtime is active, it falls back to a best-effort hardware probe and says so.
- `track` samples memory for 30 seconds and writes one session to `track.json`. Without `--format json` it writes CSV.
- `analyze` reads that file and writes a text summary. Add `--visualization --plot-dir plots` for plots.

When you want a single bundle to attach to an issue, `gpumemprof diagnose --duration 0 --output ./diag_bundle` writes one without a new tracking window. It exits `3` when it raises a risk flag, which makes it usable as a CI gate.

## Save a capture with the Python API

Use the API when you want the numbers from inside your own process, or want to mark where they came from.

```python
from stormlog import MemoryTracker

tracker = MemoryTracker(sampling_interval=0.5)
tracker.start_tracking()

train_one_epoch()  # your workload

tracker.stop_tracking()
tracker.export_events("track.json", format="json")
print(tracker.get_statistics().get("peak_memory", 0) / 1024**3, "GB peak")
```

`export_events` writes the same canonical telemetry records the CLI does, so `gpumemprof analyze track.json` works on it unchanged. It accepts `"csv"` or `"json"`.

Two variations worth knowing:

- For one bounded operation rather than a timeline, `GPUMemoryProfiler().profile_context("forward_pass")` profiles just the code inside the `with` block. It targets `torch.cuda` runtimes (CUDA and ROCm). On Apple MPS or CPU-only machines, use `MemoryTracker` instead.
- `with tracker.phase("train"):` marks a phase in the exported records, and `analyze` can then name the phase where memory grew. [Debugging a real leak](/blogs/memory-leak-walkthrough) shows why that matters.

## Save a capture from the TUI

The terminal UI is for looking first and deciding what to save afterwards.

```bash
pip install "stormlog[tui,torch]"
stormlog
```

1. Open **Monitoring** and click **Start Live Tracking**.
2. Let the workload run long enough to collect samples.
3. Click **Export JSON** (or **Export CSV**) to save the event stream.
4. Open **Visualizations**, click **Refresh Timeline**, and export a PNG or HTML plot if you want something to share.

The **Diagnostics** tab works the other way round: point it at artifacts you already saved, from any of the three routes, and compare sessions or ranks. Press `q` to quit.

## Profiling an inference server instead

If what you run is an OpenAI-compatible endpoint (vLLM, SGLang, a hosted gateway), the entry point is `stormlog infer`, which profiles from the client side and needs no access to the model's process:

```bash
stormlog infer profile \
  --base-url http://localhost:8000/v1 \
  --model Qwen/Qwen2.5-7B-Instruct \
  --requests 20 \
  --output artifacts/infer.jsonl
```

The next two guides make that run [reproducible](/blogs/reproducible-inference-profile) and show how to [read the SLO report](/blogs/read-an-slo-report) it produces.

## Next step

Save one capture today with whichever route you picked, then open it in a second one: analyze the CLI's file from Python, or load the API's export in the TUI's Diagnostics tab. Once a file moves between tools without changes, you have a workflow you can hand to a teammate.

From here, the [getting started guide](/blogs/getting-started) covers install options in more depth, and [artifacts explained](/blogs/artifacts-explained) covers what each exported file contains.
