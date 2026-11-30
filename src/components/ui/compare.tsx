"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";

const clamp = (v: number) => Math.min(100, Math.max(0, v));

/**
 * Before/after divider. Both panels occupy one grid cell, so the taller one
 * sets the height and dragging never reflows. Below `sm` the panels stack and
 * the divider is not rendered. The initial split is server-rendered.
 */
export function Compare({
  before,
  after,
  beforeLabel,
  afterLabel,
}: {
  before: ReactNode;
  after: ReactNode;
  beforeLabel: string;
  afterLabel: string;
}) {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const moveTo = (clientX: number) => {
    const box = root.current?.getBoundingClientRect();
    if (box) setPosition(clamp(((clientX - box.left) / box.width) * 100));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) moveTo(event.clientX);
  };
  const stop = () => setDragging(false);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 10 : 2;
    const next: Record<string, number> = {
      ArrowLeft: position - step,
      ArrowDown: position - step,
      ArrowRight: position + step,
      ArrowUp: position + step,
      PageDown: position - 10,
      PageUp: position + 10,
      Home: 0,
      End: 100,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    setPosition(clamp(next[event.key]));
  };

  const motion = dragging ? "" : "sm:transition-[clip-path,left] sm:duration-300 sm:ease-out";

  return (
    <div>
      <div className="mb-3 hidden gap-1 sm:flex" role="group" aria-label="Comparison view">
        {[
          [beforeLabel, 100],
          ["Split", 50],
          [afterLabel, 0],
        ].map(([label, target]) => (
          <button
            key={label}
            type="button"
            aria-pressed={position === target}
            onClick={() => setPosition(Number(target))}
            className="press h-9 rounded-md px-3 text-sm text-ink-2 hover:bg-elevated hover:text-ink aria-pressed:bg-elevated aria-pressed:text-ink"
          >
            {label}
          </button>
        ))}
      </div>
      <div
        ref={root}
        style={{ "--split": `${position}%` } as React.CSSProperties}
        className="relative grid gap-4 sm:gap-0 sm:overflow-hidden sm:rounded-2xl sm:border sm:border-line"
      >
        <div className="min-w-0 overflow-hidden max-sm:rounded-2xl max-sm:border max-sm:border-line sm:col-start-1 sm:row-start-1">
          {before}
        </div>
        <div
          className={cn(
            "min-w-0 overflow-hidden max-sm:rounded-2xl max-sm:border max-sm:border-line sm:col-start-1 sm:row-start-1 sm:[clip-path:inset(0_0_0_var(--split))]",
            motion
          )}
        >
          {after}
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Divider between ${beforeLabel} and ${afterLabel}`}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`${Math.round(position)}% ${beforeLabel}, ${100 - Math.round(position)}% ${afterLabel}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onKeyDown={onKeyDown}
          className={cn(
            "group absolute inset-y-0 left-(--split) z-10 hidden w-12 -translate-x-1/2 cursor-ew-resize touch-pan-y outline-none select-none sm:block",
            motion
          )}
        >
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink group-focus-visible:w-0.5 group-focus-visible:bg-brand" />
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-lg bg-ink text-on-light group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-brand">
            <ChevronsLeftRight aria-hidden="true" className="size-5" />
          </span>
        </div>
      </div>
    </div>
  );
}
