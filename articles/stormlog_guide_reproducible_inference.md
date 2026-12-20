# Run a Reproducible Inference Profile with Stormlog

> Arrival schedules, prompt modes, cache-state requests and the workload digest arrived in Stormlog 0.4.0 ([release notes](https://github.com/Silas-Asamoah/stormlog/releases/tag/v0.4.0)). This guide uses 0.4.4. For every option, see the [current inference guide](https://stormlog.readthedocs.io/en/latest/inference.html).

Say you change one vLLM setting, rerun your benchmark, and p95 latency drops 15%. Was it the setting? Or did the second run send different prompts, hit a warmer prefix cache, or simply receive less traffic because the server was slow?

`stormlog infer profile` can answer that, as long as you choose three things on purpose: **when requests arrive**, **what the prompts share**, and **what state the cache starts in**. Stormlog records all three, plus a digest that tells you whether two runs sent the same workload.

## Why the default isn't enough for comparisons

By default the profiler runs a *closed loop*: each worker sends its next request when the previous one finishes, and every request in a case repeats one prompt. That's a fine smoke test. For comparing two configurations it has two problems:

- A slower server receives less traffic, because workers wait on it. The load you measured depends on the thing you're measuring.
- After the first request, most of the prompt can come from the prefix cache, so you're measuring cache hits rather than prefill.

## Choose when requests arrive

Open-loop arrivals fix the schedule before the run starts. Requests go out on time whether or not the server keeps up, so a slow server builds a queue, and the report shows it.

```figure
arrival-schedule
```

| `--arrival` | When requests are sent |
| --- | --- |
| `closed` (default) | When a worker is free; `--concurrency` sets the workers |
| `fixed-rate` | Evenly spaced at `--rate` requests per second |
| `poisson` | Exponential gaps at `--rate`, drawn from `--seed` |
| `burst` | `--burst-size` requests every `--burst-interval` seconds |
| `replay` | The offsets in an `--arrival-trace` file, or a previous Stormlog artifact |

`--max-in-flight` (default 128) caps outstanding requests. When every slot is busy, `--overflow wait` (the default) holds the arrival, and `--overflow drop` records it as `dropped` without sending it.

## The command

```bash
stormlog infer profile \
  --base-url http://localhost:8000/v1 \
  --model Qwen/Qwen2.5-7B-Instruct \
  --arrival poisson --rate 4 --duration 60 \
  --seed 7 \
  --prompt-mode unique \
  --input-tokens 512 --output-tokens 128 \
  --output artifacts/poisson4_seed7.jsonl
```

- `--seed 7` fixes both the Poisson gaps and the prompt text. The default seed is `0`, so runs are repeatable even when you don't pass one; passing it makes the choice visible in your command history.
- `--prompt-mode unique` gives every request its own prefix. Use `shared-prefix` with `--shared-prefix-ratio` and `--prefix-groups` when you *want* cache hits, in controlled groups. `unique` and `shared-prefix` need `--input-tokens` of at least 32.
- `--duration 60` keeps the arrivals scheduled in a 60-second window, then lets running requests drain.

## Start from a cold cache, and know what that means

Because a seed reproduces the same prompts, running the same workload twice against one server means the second run starts with those prompts cached. Stormlog warns you about exactly this:

```text
Warning: prompts are the same for every run with --seed 7; a server that already served this workload starts with them cached. Pass --cache-reset-url or change --seed to start cold
```

To start each case cold, ask for it and give the reset route:

```bash
stormlog infer profile ... \
  --cache-state cold \
  --cache-reset-url http://localhost:8000/reset_prefix_cache
```

vLLM serves `/reset_prefix_cache` only when started with `VLLM_SERVER_DEV_MODE=1`; SGLang's equivalent is `/flush_cache`. Stormlog records the server's answer (`acknowledged`, `refused`, or `accepted_unverified`), and keeps the cache state itself `unverified`, because no engine adapter can read the cache yet. A 200 from the reset route is not proof the cache was empty. Each case gets a `run_kind` of `cold_start`, `steady_state` or `unspecified`; compare runs of the same kind.

## What to compare across runs

We ran the command above twice, with `--duration 20 --input-tokens 256 --output-tokens 64`, against the fake vLLM engine that ships in Stormlog's repository for its own qualification tests. That engine simulates timing on a CPU, so the latencies below say nothing about real hardware. The output is real Stormlog 0.4.4 output, trimmed:

```text
Workload: adabc54f6864, seed 7, prompts unique, tokenizer estimated

Cases:
- poisson4_in256_out64: p50 E2E=292.52 ms, p95 E2E=339.53 ms, p50 TTFT=19.67 ms, output=297.60 tok/s, requests=4.65 req/s
  rates per scheduled window of 20.00 s (arrival cohort)
  arrivals: poisson, offered 93, sent 93, peak in flight 6, dispatch lag p95 2.45 ms, E2E from intended arrival p95 341.10 ms
  prompts: unique, 93 distinct
```

Then we read both artifacts. Everything that defines the workload was identical; only the measurements moved:

| | Run A | Run B |
| --- | --- | --- |
| `workload_digest` | `adabc54f6864…` | `adabc54f6864…` |
| `prompts_digest` | `633ebca3f05ba4fe` | `633ebca3f05ba4fe` |
| First six intended arrivals (ms) | 0, 97.8, 138.7, 401.8, 420.6, 612.5 | 0, 97.8, 138.7, 401.8, 420.6, 612.5 |
| TTFT of the first request | 12.9 ms | 11.3 ms |

That's the check to run before believing any difference between two runs:

1. **`workload_digest` matches.** It covers the cases, arrivals, prompts, warmup, decoding settings, seed, tokenizer and requested cache state, and leaves out the endpoint and model. The same workload sent to two engine configurations has the same digest. If it differs, you changed the load, not just the server. (`spec_digest` is the same minus the seed, for runs of one design with different seeds.)
2. **`run_kind` matches.** A cold start and a warm run are different experiments.
3. **The `arrivals` blocks look alike.** Compare `sent` against `offered`, `dropped`, peak in flight and dispatch lag. A large dispatch lag means the *client* fell behind its own schedule.
4. **Read latency from the intended arrival.** When requests wait for a slot, latency from the send leaves the wait out. `E2E from intended arrival` keeps it in.

## Next step

Run your current benchmark once with `--arrival poisson --seed 7 --prompt-mode unique`, then rerun it unchanged and confirm the `Workload:` line matches. Then make your one change and run again. When you're ready to judge the result against a latency target, [read the SLO report](/blogs/read-an-slo-report).

For background on the profiler itself, see [the JAX and inference release post](/blogs/jax-and-inference-profiling), and for repeated runs with paired baselines, the [inference experiments guide](https://stormlog.readthedocs.io/en/latest/inference_experiments.html).
