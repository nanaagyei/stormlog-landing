# Read a Stormlog SLO Report: Goodput, Attainment Bounds, and What p99 Hides

> SLO goodput and attainment bounds arrived in Stormlog 0.4.1 ([release notes](https://github.com/Silas-Asamoah/stormlog/releases/tag/v0.4.1)). This guide uses 0.4.4. The full policy format and every field are in the [current SLO guide](https://stormlog.readthedocs.io/en/latest/inference_slo.html).

A latency percentile answers "how fast were the requests that finished?" An SLO answers a different question: "what share of the requests we *offered* got a good answer, in time?" The gap between the two is where incidents hide.

This guide shows how to attach an SLO to a run, how to read the line it adds to the report, and where to find the evidence behind each number.

## Attach an SLO to a run

Add `--slo` to `stormlog infer profile` (or to `stormlog infer analyze` for a run you already recorded):

```bash
stormlog infer profile ... --slo ttft:500 --slo e2e:4000
```

Each `--slo KEY:MS` adds one criterion. A request passes a criterion when its value is **at most** the limit, and it must pass every criterion to count as met. A key without a prefix is a *client* criterion, measured by Stormlog's own client. Prefix it with `server.` (for example `server.ttft:400`) to judge what vLLM reports about itself, which needs vLLM's request spans.

For anything you'll reuse, write a policy file and pass it with `--slo-file slo.json`:

```json
{
  "format": "stormlog.infer.slo",
  "version": 1,
  "name": "chat_interactive",
  "criteria": [
    {"metric": "ttft", "boundary": "client", "max_ms": 500},
    {"metric": "tpot", "boundary": "client", "max_ms": 50}
  ],
  "attainment_target": 0.98,
  "population": "offered",
  "unknown_policy": "bounds",
  "interval": {"kind": "measured_window"}
}
```

`profile` writes the policy into the artifact as an `infer.slo` record, so `analyze` judges by the same policy later unless you override it. When you do override it, the report keeps the recorded policy's name and digest under `slo.overrides` and warns you.

## A run where p50 passes and the SLO fails

We pushed Stormlog's bundled fake vLLM engine, a CPU simulator used in its qualification tests, well past its capacity: Poisson arrivals at 40 requests per second, `--max-in-flight 8 --overflow drop`, and `--slo ttft:500`. The latencies are simulated and say nothing about real hardware. The report is real Stormlog 0.4.4 output, trimmed:

```text
Total requests: 627
Successful requests: 257
Failed requests: 370 (dropped 370)

Cases:
- poisson40_in256_out64: p50 E2E=431.60 ms, p95 E2E=450.66 ms, p50 TTFT=26.90 ms, output=1096.53 tok/s, requests=17.13 req/s
  rates per scheduled window of 15.00 s (arrival cohort)
  SLO cli: attainment 41.0% of 627 offered, goodput 17.13 req/s, 0 unknown
  arrivals: poisson, offered 627, sent 257, dropped 370, peak in flight 8, dispatch lag p95 2.49 ms, E2E from intended arrival p95 453.16 ms
```

Read only the latency columns and this looks healthy: a 27 ms median TTFT against a 500 ms target. The p99 TTFT of the successful requests in the JSON report is 55 ms, also far inside the target. Yet only **41%** of offered requests were met, because 370 of them were never sent.

That's the point of the SLO line. Attainment divides by every **offered** request, including dropped, rejected, timed-out and failed ones. Those count as missed, whatever their latency would have been.

## Bounds, not a single number

Try it with the figure below. Raise the number of requests that didn't succeed and watch the p99 stay under target while attainment falls. Then raise the number that couldn't be judged.

```figure
attainment-bounds
```

Some requests can't be judged at all. A client TTFT needs a streamed response. A `server.*` criterion needs that request's vLLM span. A client TPOT needs the output token count the server reported. Stormlog never guesses. Each such request is `unknown`, and the report gives a range:

- `attainment_lower` = met / offered, counting unknowns as missed;
- `attainment_upper` = (met + unknown) / offered, counting them as met.

A lost span therefore can't look like an SLO violation, and can't hide one either. The text line prints a range whenever the two differ (the docs' example: `attainment 96.0%-98.5% of 200 offered`, with `5 unknown`), and `goodput` gets the same treatment: met requests per second, lower and upper.

When a criterion can't be judged for *any* request, the evaluation is `unmeasurable` rather than 0. Judging our run against a server criterion without spans gave:

```text
  SLO cli: unmeasurable (server.ttft: no_joined_span)
```

## What the latency block adds

`stormlog infer analyze run.jsonl --format json` gives each case a `latency` block with two estimates for every percentile:

- **`successful`**: the latency of requests that succeeded. This is the number most dashboards show.
- **`failure_penalized`**: every offered request, with each failure ranked worst. When failures are more than 1% of offered requests, p99 falls among the failures and has no value (`penalized: true`). In our run, every failure-penalized percentile from p50 up was penalized.

Each estimate also says whether there were enough requests to trust it. A p99 needs at least 1,164 requests to be marked `sufficient`; our run had 257 successes, so its 55 ms p99 came with `sufficient: false`. A p95 needs 230.

## Where the evidence lives

Every number in the SLO line traces back to records you can open:

| What | Where |
| --- | --- |
| The policy that judged the run | `infer.slo` record in the artifact; `slo.policy`, `slo.digest` and `slo.source` in the JSON report |
| Per-case attainment, goodput, met, missed, unknown | `cases[].slo` in the JSON report, with `per_criterion` counts |
| Which requests failed, and how | each `infer.request` record's `status`; the latency block's `unsuccessful` entry counts them |
| The window rates divide by | `cases[].slo.interval`: for open-loop runs, the scheduled arrival window, without the drain |

One note on goodput: Stormlog's is **goodput at the offered load**, the good requests per second at the load you sent. It is not the highest rate that still meets a target; one run can't establish that capacity.

## Next step

Add `--slo ttft:500` (or your real target) to your next profile, and look at the attainment range before you look at p95. If they disagree, the `arrivals` block and the request statuses will tell you why. To catch the same conditions on a live server rather than in a benchmark, [watch a vLLM server for incidents](/blogs/watch-vllm-for-incidents).

To make the run behind the report repeatable, start with [a reproducible inference profile](/blogs/reproducible-inference-profile).
