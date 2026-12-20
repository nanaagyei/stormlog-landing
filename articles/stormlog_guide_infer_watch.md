# Watch a vLLM Server for Incidents with stormlog infer watch

> `stormlog infer watch` arrived in Stormlog 0.4.2 ([release notes](https://github.com/Silas-Asamoah/stormlog/releases/tag/v0.4.2)). This guide uses 0.4.4, where the watcher records metrics-only incidents. The [incident capture guide](https://stormlog.readthedocs.io/en/latest/incident_capture.html) grows with the command, so check it for what's new.

Benchmarks tell you how a server behaves under the load you chose. Production chooses its own load. When latency spiked at 3 a.m., what you want next morning is the server's metrics from just before and just after, not a dashboard that has already averaged them away.

`stormlog infer watch` runs beside a vLLM server, keeps a bounded record of its recent past, and when a condition has been bad *for long enough*, seals the surrounding evidence into an incident bundle.

## Start the watcher

```bash
stormlog infer watch --root ./watch --base-url http://127.0.0.1:8000
```

It runs until Ctrl+C or SIGTERM, or for `--duration` seconds. Three properties make it safe to leave running:

- **It sends no inference traffic.** vLLM only sees `GET /metrics`, once per tick (1 second by default, `--interval` to change it).
- **It can't block the server.** The ledger and incident store write on their own threads; a stalled disk makes them drop and count records instead of piling up.
- **It's bounded.** History in memory is capped at 600 seconds and 32 MiB by default, and the incident store has limits on total bytes, count and age.

If your server needs a bearer token for `/metrics`, put it in an environment variable and pass its name with `--api-key-env`.

## What "sustained" means

A trigger checks a window of the last `W` seconds of scrapes at every tick. When the window is violating, the trigger goes *pending* and starts counting. It fires only once it has been violating for the hold time `F`. A short spike never makes it that far.

```figure
sustained-trigger
```

The defaults are `W` = 30 s and `F` = 60 s. The docs give two guarantees, both about the metric the watcher sees, not the fault behind it:

- **A violation shorter than `F − W − Δ` never fires.** With the defaults and 1-second ticks, that's anything under 29 seconds.
- **A lasting violation fires on time.** Once the window turns violating, the trigger fires about `F` later. A gauge judged on its minimum needs the whole window above the threshold first, so expect roughly `W + F` from onset.

A failed scrape is a *data gap*, not a clear: the pending count pauses, and only resets when gaps exceed a tolerance. So a flaky scraper doesn't silently reset every trigger. Separate health triggers report the scraper itself: three consecutive failed scrapes, 5% failed out of the last 60, or a frozen exporter.

Without a config, the watcher evaluates two of Stormlog's built-in signals over vLLM's metrics, `queue_saturation` and `kv_preemption_pressure`, plus those health triggers. To watch your own threshold, pass `--config watch.json`:

```json
{
  "format": "stormlog.infer.watch_config",
  "version": 1,
  "server": {"base_url": "http://127.0.0.1:8000"},
  "triggers": [
    {
      "id": "queue_backlog",
      "kind": "metric",
      "window_seconds": 30,
      "hold_seconds": 60,
      "gauge": {"family": "vllm:num_requests_waiting", "at_least": 32}
    }
  ]
}
```

A config that lists its own triggers keeps the default health triggers beside them, so the watcher never loses sight of its own scraper. If the server runs several engines (data parallelism), name the engine with `server.engine` or a trigger's own `engine`; otherwise every window is a data gap and the watch ends unsound.

## What gets saved

```text
watch/
  ledger/        every record the watcher wrote, append-only
  incidents/     one bundle per incident
  report.json    the stormlog.report written when the watch ends
```

An incident's bundle holds two windows of scrapes. The *pre-window* reaches back to the start of the trigger's first violating window, at most `pre_seconds` (120 by default). The *post-window* runs `post_seconds` (60) past the firing. Each window states its fidelity: `complete`, `partial` (a scrape failed, ticks were missed, or the watch stopped first) or `missing`. Bundles are inference artifacts, so Stormlog's loaders read them like any profile.

We ran the watcher against the fake vLLM engine from Stormlog's qualification tests, using the config above with a 5-second window, a 10-second hold, a threshold of 4 waiting requests, and shorter incident windows, and pushed the engine into a queue. This is a simulator on a laptop, so it proves only the mechanics. The watch exited `3`, and `report.json` read, trimmed:

```json
{
  "report_kind": "inference_watch",
  "tool": {"name": "stormlog", "command": "infer watch", "version": "0.4.4"},
  "verdict": {
    "status": "findings",
    "exit_code": 3,
    "summary": "1 incident(s) recorded, 1 counting toward the exit code"
  },
  "findings": [
    {
      "kind": "incident_metric",
      "title": "Incident from trigger queue_backlog",
      "evidence": [{"kind": "incident_bundle", "path": "incidents/inc-20261220T013152Z-0001-da5bb9ca"}]
    }
  ]
}
```

The bundle's incident record said both windows were `complete`: 16 scrapes attempted against 15 expected in the pre-window (the docs allow one either way), 10 of 10 in the post-window, none failed.

## What a watch report can and cannot tell you

It **can** establish that a condition on the server's own metrics held for at least the hold time, when it fired, and what the metrics looked like around it, with a statement of how complete that record is.

It **cannot** tell you why. A `queue_saturation` incident says the mechanism is *suspected*. Every figure is engine-wide, covering all of the server's traffic, so the watcher can't attribute a backlog to one client or request. In 0.4.4, incidents hold metrics only: no request spans, no profiler trace. And a 20-second fault can keep a queue saturated for much longer, so the incident's start is when the metric went bad, not necessarily when the cause did.

Exit codes make it scriptable: `0` when no counting incident was recorded, `3` when at least one was, `1` when the watch itself was unsound (for example, no scrape ever succeeded), and `2` for an unusable setting or a root another watcher already holds. `report.json` lists the reasons under `payload.unsound`.

## Next step

Run the watcher beside a staging vLLM server for an afternoon with the defaults, then read `report.json`. If it stays quiet, you have a baseline for what a normal day looks like. To check the capture path end to end without waiting for a real incident, `--test-trigger every=SECONDS` fires test incidents that never count toward the exit code.

When an incident points at latency, reproduce the load with [a reproducible inference profile](/blogs/reproducible-inference-profile) and judge it with [an SLO report](/blogs/read-an-slo-report).
