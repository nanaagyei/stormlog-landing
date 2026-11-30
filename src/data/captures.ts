import captures from "./captures.json";

type Point = [seconds: number, allocatedMiB: number, reservedMiB: number];
interface TrainingRun {
  points: Point[];
  phases: { name: string; start: number; end: number }[];
}

/** Recorded with stormlog 0.4.3. Provenance: docs/website-redesign/CONTENT-SOURCES.md */
export const RETAINED = captures.training.retained as TrainingRun;
export const DETACHED = captures.training.detached as TrainingRun;

/** [arrival s, TTFT ms, end-to-end ms, requests in flight at dispatch] */
export const REQUESTS = captures.inference.requests as [number, number, number, number][];
export const SLO_TTFT_MS = captures.inference.sloTtftMs;
export const REQUESTS_MET = REQUESTS.filter((r) => r[1] <= SLO_TTFT_MS).length;
