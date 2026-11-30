"use client";

import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export default function WorkflowTrace({
  scope,
  run,
}: {
  scope: RefObject<HTMLDivElement | null>;
  run: number;
}) {
  // One pass from left to right on request. At rest every node is fully drawn.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const nodes = gsap.utils.toArray<HTMLElement>("[data-node]");
        const links = gsap.utils.toArray<HTMLElement>("[data-link]");
        const vertical = window.innerWidth < 1024;
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        nodes.forEach((node, i) => {
          tl.fromTo(
            node,
            { borderColor: "#40c589" },
            { borderColor: "#23282c", duration: 0.9, ease: "power1.in", clearProps: "borderColor" },
            i * 0.42
          );
          if (links[i]) {
            tl.fromTo(
              links[i],
              vertical ? { scaleY: 0 } : { scaleX: 0 },
              { scaleX: 1, scaleY: 1, duration: 0.42, clearProps: "transform" },
              i * 0.42
            );
          }
        });
      });
      return () => mm.revert();
    },
    { scope, dependencies: [run], revertOnUpdate: true }
  );

  return null;
}
