"use client";

import { useEffect } from "react";
import { playNote } from "../sound/sound";

export const SHOCK_EVENT = "portfolio:shock";

type Letter = { element: HTMLElement; x: number; y: number; turn: number; vx: number; vy: number; vturn: number; left: number; top: number; resting: boolean; near: boolean };
type Heading = { element: HTMLElement; letters: Letter[]; size: number; hero: boolean; visible: boolean };

// Layout position, so letters that are mid-animation still report where they rest.
function layoutPosition(element: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let node: Element | null = element; node instanceof HTMLElement; node = node.offsetParent) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { left, top };
}

// Headline letters lean away from the cursor and spring back.
export function LetterPush() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const headings: Heading[] = [...document.querySelectorAll<HTMLElement>(".hero-heading, h2[data-text-reveal]")].map((element) => ({
      element,
      hero: element.classList.contains("hero-heading"),
      size: 0,
      visible: false,
      letters: [...element.querySelectorAll<HTMLElement>(".hero-letter, .heading-letter")].map((letter) => ({
        element: letter, x: 0, y: 0, turn: 0, vx: 0, vy: 0, vturn: 0, left: 0, top: 0, resting: true, near: false,
      })),
    }));
    const pointer = { x: -9999, y: -9999 };
    let frame = 0;
    let previous = 0;

    const measure = () => {
      for (const heading of headings) {
        heading.size = Number.parseFloat(getComputedStyle(heading.element).fontSize);
        const origin = layoutPosition(heading.element);
        for (const letter of heading.letters) {
          const { left, top } = layoutPosition(letter.element);
          letter.left = left - origin.left + letter.element.offsetWidth / 2;
          letter.top = top - origin.top + letter.element.offsetHeight / 2;
        }
      }
    };

    const render = (now: number) => {
      frame = 0;
      const elapsed = Math.min(0.05, previous ? (now - previous) / 1000 : 1 / 60);
      previous = now;
      let moving = false;
      for (const { element, letters, size, hero, visible } of headings) {
        if (!visible) continue;
        const box = element.getBoundingClientRect();
        const reach = size * (hero ? 0.85 : 1.25);
        letters.forEach((letter, index) => {
          const dx = box.left + letter.left - pointer.x;
          const dy = box.top + letter.top - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const force = distance < reach ? (1 - distance / reach) ** 2 : 0;
          if (letter.resting && force < 0.002) return;
          const near = force > 0.16;
          if (hero && near && !letter.near) playNote(index);
          letter.near = near;

          const push = force * size * (hero ? 0.15 : 0.3) / distance;
          const steps = Math.ceil(elapsed * 120);
          const time = elapsed / steps;
          for (let step = 0; step < steps; step++) {
            letter.vx += ((dx * push - letter.x) * 150 - letter.vx * 12) * time;
            letter.vy += ((dy * push - letter.y) * 150 - letter.vy * 12) * time;
            letter.vturn += ((Math.sign(dx) * force * 9 - letter.turn) * 150 - letter.vturn * 12) * time;
            letter.x += letter.vx * time;
            letter.y += letter.vy * time;
            letter.turn += letter.vturn * time;
          }
          const energy = Math.abs(letter.x) + Math.abs(letter.y) + Math.abs(letter.turn)
            + (Math.abs(letter.vx) + Math.abs(letter.vy) + Math.abs(letter.vturn)) * 0.05;
          letter.resting = force < 0.002 && energy < 0.12;
          if (letter.resting) {
            Object.assign(letter, { x: 0, y: 0, turn: 0, vx: 0, vy: 0, vturn: 0 });
            letter.element.style.translate = "";
            letter.element.style.rotate = "";
            return;
          }
          moving = true;
          letter.element.style.translate = `${letter.x.toFixed(2)}px ${letter.y.toFixed(2)}px`;
          letter.element.style.rotate = `${letter.turn.toFixed(2)}deg`;
        });
      }
      if (moving) schedule();
      else previous = 0;
    };
    const schedule = () => {
      if (!frame && motion.matches) frame = requestAnimationFrame(render);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      schedule();
    };
    const leave = () => {
      pointer.x = pointer.y = -9999;
      schedule();
    };
    // Landing in the chair knocks the name. The middle letters jump the most.
    const shock = () => {
      const hero = headings.find(({ hero }) => hero);
      hero?.letters.forEach((letter, index, all) => {
        const offset = index - (all.length - 1) / 2;
        letter.vy -= hero.size * 3.4 / (1 + Math.abs(offset) * 0.7);
        letter.vturn += offset * 46;
        letter.resting = false;
      });
      schedule();
    };

    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const heading = headings.find(({ element }) => element === target);
        if (heading) heading.visible = isIntersecting;
      }
    });
    headings.forEach(({ element }) => seen.observe(element));
    measure();
    void document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener(SHOCK_EVENT, shock);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener(SHOCK_EVENT, shock);
    };
  }, []);

  return null;
}
