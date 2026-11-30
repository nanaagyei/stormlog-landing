"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Applies the user's `prefers-reduced-motion` setting to every Framer Motion
 * animation in the tree.
 *
 * Framer animates through JS rather than CSS transitions, so the global
 * `prefers-reduced-motion` block in globals.css — which clamps
 * animation/transition durations — never reaches it. Framer's own default is
 * `reducedMotion: "never"`, so without this animations would play
 * regardless of the setting. `"user"` disables transform and layout animation
 * while keeping opacity, so content still fades in rather than snapping.
 *
 * GSAP (workflow section only) checks the preference through gsap.matchMedia.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
