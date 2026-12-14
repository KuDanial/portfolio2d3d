"use client";

import { useEffect, useRef } from "react";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

// A fixed seed keeps the server and browser drawings identical.
const stars = (() => {
  let seed = 20;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 90 }, () => ({
    x: (next() * 1600).toFixed(1),
    y: (next() ** 1.4 * 760).toFixed(1),
    r: (0.5 + next() ** 3 * 1.5).toFixed(2),
    o: (0.35 + next() * 0.65).toFixed(2),
  }));
})();

// One sky behind the whole page. Scrolling takes it from day to golden hour, twilight, and night.
export function SkyStage() {
  const goldRef = useRef<HTMLDivElement>(null);
  const twilightRef = useRef<HTMLDivElement>(null);
  const nightRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const moonRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const experience = document.getElementById("experience");
    const contact = document.getElementById("contact");
    const dayClouds = document.querySelector<HTMLElement>(".sky-descent .sky-backdrop");
    const nightClouds = document.querySelector<HTMLElement>(".sky-footer");
    const gold = goldRef.current;
    const twilight = twilightRef.current;
    const night = nightRef.current;
    const sun = sunRef.current;
    const moon = moonRef.current;
    if (!experience || !contact || !gold || !twilight || !night || !sun || !moon) return;
    let frame = 0;

    const paint = () => {
      frame = 0;
      const height = window.innerHeight;
      const experienceTop = experience.getBoundingClientRect().top / height;
      const contactTop = contact.getBoundingClientRect().top / height;
      const dusk = smooth(clamp((0.95 - experienceTop) / 1.1));
      const violet = smooth(clamp((1.36 - contactTop) / 0.3));
      const dark = smooth(clamp((1.12 - contactTop) / 0.46));
      const travel = clamp(window.scrollY / Math.max(1, root.scrollHeight - height));
      gold.style.opacity = dusk.toFixed(3);
      twilight.style.opacity = violet.toFixed(3);
      night.style.opacity = dark.toFixed(3);
      sun.style.opacity = (1 - violet).toFixed(3);
      sun.style.transform = `translate3d(0, ${(travel * 82).toFixed(2)}svh, 0) scale(${(1 + dusk * 0.45).toFixed(3)})`;
      moon.style.transform = `translate3d(0, ${((1 - dark) * 34).toFixed(2)}svh, 0)`;
      if (dayClouds) dayClouds.style.opacity = (1 - violet * 0.45 - dark * 0.4).toFixed(3);
      if (nightClouds) nightClouds.style.opacity = dark.toFixed(3);
      // Light text takes over while the twilight is still deepening.
      root.toggleAttribute("data-night", violet > 0.5);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    schedule();
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className="sky-stage" aria-hidden="true">
      <div className="sky-sun" ref={sunRef} />
      <div className="sky-gold" ref={goldRef} />
      <div className="sky-twilight" ref={twilightRef} />
      <div className="sky-night" ref={nightRef}>
        <svg className="sky-stars" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" fill="#e9f3ff">
          {stars.map(({ x, y, r, o }, index) => <circle key={index} cx={x} cy={y} r={r} opacity={o} />)}
        </svg>
        <svg className="sky-moon" ref={moonRef} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="#f4ecd0" />
          <path d="M50 4a46 46 0 0 1 0 92c20-12 30-27 30-46S70 16 50 4Z" fill="#d9cfae" opacity=".6" />
          <circle cx="34" cy="36" r="9" fill="#ddd3b3" />
          <circle cx="56" cy="64" r="12" fill="#ddd3b3" />
          <circle cx="62" cy="30" r="5" fill="#ddd3b3" />
          <circle cx="28" cy="62" r="5" fill="#ddd3b3" />
        </svg>
      </div>
    </div>
  );
}
