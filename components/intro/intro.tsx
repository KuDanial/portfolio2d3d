"use client";

import { useEffect, useRef } from "react";
import { SHOCK_EVENT } from "../shared/letter-push";
import { YoyoSpool } from "../shared/yoyo-spool";
import { play } from "../sound/sound";

const shortestLoad = 1200;
const longestLoad = 4500;
// Match the drop keyframes in intro.css.
const touchdown = 1150;
const finished = 2000;

// The yo-yo pays out with the real loading progress, snaps back up, and the hero drops in.
export function Intro() {
  const yoyoRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "load") return;
    let frame = 0;
    const timers: number[] = [];
    const controller = new AbortController();
    const { signal } = controller;

    const finish = () => {
      if (signal.aborted) return;
      controller.abort();
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
      delete root.dataset.intro;
      // The fall path starts at the chair, so measure it again now that the chair is in place.
      window.dispatchEvent(new Event("resize"));
    };

    // A page restored partway down should not replay the opening.
    if (window.scrollY > 40) {
      finish();
      return;
    }

    let loaded = 0;
    const count = () => { loaded++; };
    const waits = [
      document.fonts.ready,
      ...[...document.querySelectorAll<HTMLImageElement>(".character-frame img")].map((image) => image.decode()),
    ];
    waits.forEach((wait) => wait.then(count, count));

    const started = performance.now();
    const tick = (now: number) => {
      const elapsed = now - started;
      const real = elapsed > longestLoad ? 1 : loaded / waits.length;
      const paced = Math.min(1, elapsed / shortestLoad);
      const progress = Math.min(real, 1 - (1 - paced) ** 2);
      yoyoRef.current?.style.setProperty("--progress", progress.toFixed(3));
      if (countRef.current) countRef.current.textContent = `${Math.round(progress * 100)}%`;
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      root.dataset.intro = "play";
      timers.push(
        window.setTimeout(() => {
          play("thud");
          window.dispatchEvent(new Event(SHOCK_EVENT));
        }, touchdown),
        window.setTimeout(finish, finished),
      );
    };
    frame = requestAnimationFrame(tick);

    const options = { passive: true, signal };
    for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(type, finish, options);
    return () => {
      // Development mounts twice. Leave the attribute so the second mount can run.
      controller.abort();
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-clouds"><span /><span /><span /><span /></div>
      <div className="intro-yoyo" ref={yoyoRef}>
        <span className="intro-string" />
        <span className="intro-spool"><YoyoSpool /></span>
        <span className="intro-count" ref={countRef}>0%</span>
      </div>
    </div>
  );
}
