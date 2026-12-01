"""Record the two memory timelines shown on the homepage.

Both runs train and validate the same small conv net on random tensors.
Validation runs without `torch.no_grad()`, a common slip. The two runs differ in
one line: "retained" appends the validation loss tensor, which keeps its autograd
graph alive, and "detached" appends `loss.item()`.

Usage: python capture_training.py retained out.json
       python capture_training.py retained      (prints only, no tracker)
"""

import contextlib
import sys
import time

import torch
from torch import nn

from stormlog import MemoryTracker

mode = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else None
torch.manual_seed(0)
dev = torch.device("mps")
net = nn.Sequential(
    nn.Conv2d(3, 32, 3, padding=1), nn.ReLU(), nn.Conv2d(32, 32, 3, padding=1), nn.ReLU(),
    nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, 10),
).to(dev)
opt = torch.optim.SGD(net.parameters(), lr=0.01)
tracker = MemoryTracker(device=dev, sampling_interval=0.1) if out else None
phase = tracker.phase if tracker else lambda name: contextlib.nullcontext()
val_losses = []


def forward():
    x = torch.randn(16, 3, 64, 64, device=dev)
    y = torch.randint(0, 10, (16,), device=dev)
    return nn.functional.cross_entropy(net(x), y)


# Compile the Metal kernels before recording, so the first step is not special.
forward().backward()
opt.zero_grad()
if tracker:
    tracker.start_tracking()
for epoch in range(1, 4):
    with phase(f"train {epoch}"):
        for _ in range(8):
            opt.zero_grad()
            loss = forward()
            loss.backward()
            opt.step()
            train_loss = loss.item()
            del loss
            time.sleep(0.25)
    with phase(f"val {epoch}"):
        for _ in range(8):
            loss = forward()
            val_loss = loss.item()
            val_losses.append(loss if mode == "retained" else loss.item())
            del loss
            time.sleep(0.25)
    print(f"epoch {epoch} loss {train_loss:.4f} val {val_loss:.4f}")
time.sleep(0.5)
print(f"allocated {torch.mps.current_allocated_memory() / 2**20:.1f} MiB")
if tracker:
    tracker.stop_tracking()
    tracker.export_events(out, format="json")
