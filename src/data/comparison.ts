/**
 * Cases from tests/fixtures/infer/comparison_contract_v1.json upstream. They
 * define how `stormlog infer compare` must decide; they are not benchmarks.
 */
export interface ComparisonCase {
  value: string;
  label: string;
  summary: string;
  direction: "lower is better" | "higher is better";
  baseline: number[];
  candidate: number[];
  effect: number;
  lower: number;
  upper: number;
  budget: number;
  gate: "Fail" | "Pass" | "Not evaluable";
  reason: string;
  exit: string;
}

export const COMPARISON_CASES: ComparisonCase[] = [
  {
    value: "regression",
    label: "Regression",
    summary: "Latency rose in all six blocks.",
    direction: "lower is better",
    baseline: [100, 102, 98, 101, 99, 100],
    candidate: [140, 143, 137, 141, 138.5, 140.5],
    effect: 40.0,
    lower: 39.67,
    upper: 40.33,
    budget: 5,
    gate: "Fail",
    reason: "exceeds_budget",
    exit: "Exit code 4",
  },
  {
    value: "unchanged",
    label: "Unchanged",
    summary: "Throughput moved within run-to-run noise.",
    direction: "higher is better",
    baseline: [100, 102, 98, 101, 99, 100],
    candidate: [100.5, 101.5, 98.5, 100.5, 99.5, 100],
    effect: 0.09,
    lower: -0.43,
    upper: 0.6,
    budget: 5,
    gate: "Pass",
    reason: "within the 5% budget",
    exit: "Exit code 0",
  },
  {
    value: "undecided",
    label: "Too few runs",
    summary: "Two pairs give an interval too weak to gate on.",
    direction: "lower is better",
    baseline: [100, 102],
    candidate: [104, 106.5],
    effect: 4.21,
    lower: 1.62,
    upper: 6.85,
    budget: 50,
    gate: "Not evaluable",
    reason: "insufficient_blocks",
    exit: "Exit code 4, never a silent pass",
  },
];
