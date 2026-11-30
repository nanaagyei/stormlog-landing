"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { REDUCED } from "./use-scroll-progress";

gsap.registerPlugin(ScrollTrigger);

/** Lenis on the GSAP ticker (one frame loop), plus smooth same-page links. */
function smoothScroll() {
  const lenis = new Lenis({
    lerp: 0.12,
    allowNestedScroll: true,
    // Radix marks the body while a dialog is open.
    prevent: () => document.body.hasAttribute("data-scroll-locked"),
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // Capture phase: preventDefault here makes next/link skip its own jump.
  const onClick = (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest?.("a[href*='#']") as HTMLAnchorElement | null;
    if (!link || link.target || link.origin !== location.origin || link.pathname !== location.pathname) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, "", link.hash);
    lenis.scrollTo(target, { force: true });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  document.addEventListener("click", onClick, true);

  return {
    settle: () => {
      lenis.stop();
      lenis.start();
    },
    destroy: () => {
      document.removeEventListener("click", onClick, true);
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}

/** Pointer position as CSS variables; globals.css decides what they do. */
function pointerEffects() {
  let held: HTMLElement | null = null;
  const reset = () => {
    for (const name of ["--rx", "--ry", "--tx", "--ty"]) held?.style.removeProperty(name);
    held = null;
  };
  const onMove = (event: PointerEvent) => {
    const at = event.target as Element | null;
    const spot = at?.closest?.<HTMLElement>("[data-spot]");
    if (spot) {
      const box = spot.getBoundingClientRect();
      spot.style.setProperty("--mx", `${event.clientX - box.left}px`);
      spot.style.setProperty("--my", `${event.clientY - box.top}px`);
    }
    const moving = at?.closest?.<HTMLElement>("[data-tilt], [data-magnetic]") ?? null;
    if (moving !== held) reset();
    held = moving;
    if (!moving) return;
    const box = moving.getBoundingClientRect();
    const dx = (event.clientX - box.left) / box.width - 0.5;
    const dy = (event.clientY - box.top) / box.height - 0.5;
    if (moving.hasAttribute("data-tilt")) {
      const max = Number(moving.dataset.tilt) || 4;
      moving.style.setProperty("--rx", `${-dy * max}deg`);
      moving.style.setProperty("--ry", `${dx * max}deg`);
    } else {
      moving.style.setProperty("--tx", `${dx * 14}px`);
      moving.style.setProperty("--ty", `${dy * 10}px`);
    }
  };
  document.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", reset);
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", reset);
    reset();
  };
}

/** Scroll effects, declared in markup with data attributes. */
function scrollEffects() {
  const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);
  // Anything already on screen when this chunk arrives stays put.
  const below = (el: HTMLElement) => el.getBoundingClientRect().top > innerHeight * 0.92;

  all("[data-rise]").filter(below).forEach((el) => {
    gsap.from(el.querySelectorAll("[data-word]"), {
      yPercent: 115,
      duration: 0.9,
      ease: "power4.out",
      stagger: 0.045,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
  all("[data-fade]").filter(below).forEach((el) => {
    gsap.from(el, {
      y: 36,
      opacity: 0,
      duration: 0.9,
      delay: Number(el.dataset.fade) || 0,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
  all("[data-words]").forEach((el) => {
    gsap.fromTo(
      el.querySelectorAll("[data-word]"),
      { opacity: 0.42 },
      { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: 0.4 } }
    );
  });
  all("[data-lay]").forEach((el) => {
    gsap.fromTo(
      el,
      { rotateX: 22, scale: 0.9, transformPerspective: 1400, transformOrigin: "50% 0%" },
      { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 24%", scrub: 0.5 } }
    );
  });
  all("[data-drift]").forEach((el) => {
    const d = Number(el.dataset.drift);
    gsap.fromTo(el, { xPercent: -d }, { xPercent: d, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
  all("[data-parallax]").forEach((el) => {
    const d = Number(el.dataset.parallax);
    gsap.fromTo(el, { yPercent: d }, { yPercent: -d, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
  // Paths carry pathLength=1, so one unit is the whole line.
  all("[data-draw]").forEach((el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 100%", end: "top 45%", scrub: 0.5 } });
    el.querySelectorAll("[data-line]").forEach((line, i) => {
      tl.fromTo(line, { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 1 }, i * 0.12);
    });
    const marks = el.querySelectorAll("[data-mark]");
    if (marks.length) tl.from(marks, { opacity: 0, scale: 0.6, transformOrigin: "50% 50%", stagger: 0.04, duration: 0.4 }, 0.15);
  });
  all("[data-turn]").forEach((el) => {
    gsap.fromTo(el, { rotate: -70, svgOrigin: "150 150" }, { rotate: Number(el.dataset.turn) % 2 ? -190 : 60, svgOrigin: "150 150", ease: "none", scrollTrigger: { trigger: el.closest("[data-spot]") ?? el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
  all("[data-progress]").forEach((el) => {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
  });
}

export default function Effects() {
  const pathname = usePathname();
  const scroll = useRef<ReturnType<typeof smoothScroll> | null>(null);

  // A glide from the previous page must not overwrite where the new one opens.
  useLayoutEffect(() => scroll.current?.settle(), [pathname]);

  useEffect(() => {
    if (matchMedia(REDUCED).matches) return;
    const smooth = (scroll.current = smoothScroll());
    const stopPointer = matchMedia("(hover: hover) and (pointer: fine)").matches ? pointerEffects() : undefined;
    return () => {
      smooth.destroy();
      scroll.current = null;
      stopPointer?.();
    };
  }, []);

  useEffect(() => {
    if (matchMedia(REDUCED).matches) return;
    const context = gsap.context(scrollEffects);
    // Late images and fonts move trigger positions.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    return () => context.revert();
  }, [pathname]);

  return null;
}
