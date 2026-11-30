"use client";

import dynamic from "next/dynamic";

/** GSAP and Lenis stay out of the initial bundle; the page is complete without them. */
export const EffectsLoader = dynamic(() => import("./effects"), { ssr: false });
