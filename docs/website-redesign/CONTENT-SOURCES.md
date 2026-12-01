# Content sources

Upstream: `Silas-Asamoah/stormlog` main at `d0402b4beb0a7a3a602a0927861b5fa281fc8c2b` (2026-11-03, 56 commits after v0.4.3). Published: PyPI 0.4.3 (2026-10-27), MIT, Python 3.10 or newer.

| Content | Source | Status |
| --- | --- | --- |
| TUI screenshots, `infer diagnose` output | Upstream docs images, copied unchanged. Inline views crop the window title bar; "Full size" shows the whole image | Published |
| Diagnosis section numbers | `docs/benchmarks/readme-media.json`: vLLM 0.30.0, Qwen3-0.6B, NVIDIA L4, 601 requests | Published |
| Run comparison cases | `tests/fixtures/infer/comparison_contract_v1.json` | Contract fixtures, labelled as such |
| Training and before/after timelines | `captures/capture_training.py`, run for this site | Recorded |
| Inference time-to-first-token plot | Replay run for this site, below | Recorded |
| Request lifetime diagram | Schematic, labelled as such | Illustration |
| CUPTI collector | Upstream main only | Labelled "not yet published" |
| Release feed | `src/data/updates.json`, corrected against the 0.4.3 CLI | Published |

## Recorded runs

Both on one Apple M1 with 8 GB, Stormlog 0.4.3. They show the shape of the output and are not benchmarks.

**Training.** PyTorch 2.15 MPS, three epochs of eight training and eight validation steps. The only difference is `val_losses.append(loss)` against `val_losses.append(loss.item())`, with validation outside `torch.no_grad()`. The leak is deliberate. Peak allocated 402.2 MiB against 0.1 MiB at the end of the run. Stormlog raised no alert on either run, so the site claims a timeline and not a detection.

**Inference.** mlx-lm 0.32.2 serving `mlx-community/Qwen2.5-0.5B-Instruct-4bit` (revision `a5339a41`), replaying `captures/arrivals.jsonl`:

```bash
stormlog infer profile --engine mlx-lm --input-tokens 256 --output-tokens 64 \
  --prompt-mode unique --warmup-requests 2 --slo ttft:500 --tokenizer none   # plus endpoint, model and replay file
```

130 of 130 succeeded; 48 (36.9%) met the 500 ms target. An earlier run met it for every request because repeated prompts were cached, so it was redone with unique prompts and a longer burst.

`captures/extract.py` reduces both exports to `src/data/captures.json`. Raw exports are not committed because they contain host details.
