"use client";

import Lenis from "lenis";
import { useEffect } from "react";

// Glide between mouse wheel steps. Touch screens keep their own native momentum.
export function SmoothScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    // End the current glide so links and keyboard scrolling never compete with it.
    const settle = () => {
      lenis?.stop();
      lenis?.start();
    };

    const update = () => {
      lenis?.destroy();
      lenis = reducedMotion.matches ? null : new Lenis({
        autoRaf: true,
        // Higher is snappier, lower is floatier.
        lerp: 0.1,
        // Project popups scroll their own content, not the page behind them.
        prevent: (node) => node instanceof HTMLDialogElement,
      });
    };

    update();
    reducedMotion.addEventListener("change", update);
    window.addEventListener("click", settle, true);
    window.addEventListener("keydown", settle, true);
    window.addEventListener("popstate", settle);

    return () => {
      reducedMotion.removeEventListener("change", update);
      window.removeEventListener("click", settle, true);
      window.removeEventListener("keydown", settle, true);
      window.removeEventListener("popstate", settle);
      lenis?.destroy();
    };
  }, []);

  return null;
}
