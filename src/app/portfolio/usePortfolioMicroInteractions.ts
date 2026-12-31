"use client";

import { useEffect } from "react";
import type { RefObject } from "react";

export default function usePortfolioMicroInteractions(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const reset = (element: Element) => {
      element.classList.remove(stylesTiltingClass);
      (element as HTMLElement).style.removeProperty("--tilt-x");
      (element as HTMLElement).style.removeProperty("--tilt-y");
      (element as HTMLElement).style.removeProperty("--magnet-x");
      (element as HTMLElement).style.removeProperty("--magnet-y");
      (element as HTMLElement).style.removeProperty("--glow-x");
      (element as HTMLElement).style.removeProperty("--glow-y");
    };

    const onPointerMove = (event: PointerEvent) => {
      const target = (event.target as Element).closest?.("[data-micro], [data-tilt]") as HTMLElement | null;
      if (!target || !root.contains(target)) return;
      const rect = target.getBoundingClientRect();
      const px = (event.clientX - rect.left) / Math.max(rect.width, 1);
      const py = (event.clientY - rect.top) / Math.max(rect.height, 1);
      const nx = px - 0.5;
      const ny = py - 0.5;
      target.classList.add(stylesTiltingClass);
      target.style.setProperty("--tilt-x", `${(-ny * 5).toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${(nx * 6).toFixed(2)}deg`);
      target.style.setProperty("--glow-x", `${(px * 100).toFixed(1)}%`);
      target.style.setProperty("--glow-y", `${(py * 100).toFixed(1)}%`);
      if (target.hasAttribute("data-magnetic")) {
        target.style.setProperty("--magnet-x", `${(nx * 8).toFixed(1)}px`);
        target.style.setProperty("--magnet-y", `${(ny * 6).toFixed(1)}px`);
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      const target = (event.target as Element).closest?.("[data-micro], [data-tilt]") as HTMLElement | null;
      if (!target) return;
      const related = event.relatedTarget as Node | null;
      if (related && target.contains(related)) return;
      reset(target);
    };

    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerout", onPointerOut);
    return () => {
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerout", onPointerOut);
    };
  }, [rootRef]);
}

const stylesTiltingClass = "microTilting";
