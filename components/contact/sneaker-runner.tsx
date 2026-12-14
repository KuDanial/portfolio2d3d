"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { play } from "../sound/sound";
import styles from "./sneaker-runner.module.css";

const DEFAULT_WIDTH = 320;
const HEIGHT = 76;
const SHOE_X = 45;
const BEST_KEY = "danny-portfolio:sneaker-best";

// y: yellow leather, k: black stripes, w: white midsole, g: gum outsole
const SNEAKER = [
  "..yyyy............",
  ".yyyyyyk..........",
  ".kyyyyyykw........",
  ".kkyyykyykw.......",
  ".kyykyykyyykw.....",
  ".kyyykkyykyyyyy...",
  ".yyykyykyykyyyyyy.",
  ".yykyyykyyykyyyyyy",
  ".wwwwwwwwwwwwwwwww",
  "..gggggggggggggggg",
];
const NEAR = { y: "#f5bd1b", k: "#1d1608", w: "#ffffff", g: "#b9772a" };
const FAR = { y: "#a98013", k: "#120e06", w: "#a9adb3", g: "#74501f" };

const ANGLES = ["...#...#...", "..#.....#..", ".#.......#.", "#.........#", ".#.......#.", "..#.....#..", "...#...#..."];
const BRACES = ["..##...##..", ".#.......#.", ".#.......#.", "#.........#", ".#.......#.", ".#.......#.", "..##...##.."];
const TAG = ["...#.....#.#...", "..#......#..#..", ".#......#....#.", "#......#......#", ".#....#......#.", "..#...#.....#..", "...#.#.....#..."];

function obstacle(rows: string[], minScore = 0) {
  return { rows, width: rows[0].length * 2, height: rows.length * 2, minScore };
}

const SINGLE = obstacle(ANGLES);
const OBSTACLES = [
  SINGLE,
  obstacle(BRACES),
  obstacle(["###.....###", "#.........#", "#.........#", "#.........#", "#.........#", "#.........#", "###.....###"]), // []
  obstacle(["..#.....#..", ".#.......#.", "#.........#", "#.........#", "#.........#", ".#.......#.", "..#.....#.."]), // ()
  obstacle(["........", ".....#..", "####..#.", ".......#", "####..#.", ".....#..", "........"]), // =>
  obstacle([".........", ".#....#..", ".#....#..", "###..###.", ".#....#..", ".#....#..", "........."]), // ++
  obstacle([".#...#.", "#######", ".#...#.", ".#...#.", "#######", ".#...#.", ".#...#."], 25), // #
  obstacle(["###...#", "#.#..#.", "###.#..", "...#...", "..#.###", ".#..#.#", "#...###"], 25), // %
  obstacle(["...#....", "#..#....", "#.#####.", "...#....", "#.#####.", ".#......", "#......."], 25), // !=
  obstacle([".###....###.", "#...#..#...#", ".##.....##..", ".##.....##..", "#..##..#..##", "#..#...#..#.", ".##.#...##.#"], 25), // &&
  obstacle(TAG, 25),
  obstacle(ANGLES.map((row, i) => row + "..." + BRACES[i]), 55), // <> {}
  obstacle([...TAG, ".".repeat(TAG[0].length), ...TAG], 100),
];

type Obstacle = { x: number; shape: ReturnType<typeof obstacle> };

function createRun(width = DEFAULT_WIDTH) {
  const obstacles: Obstacle[] = [{ x: width - SINGLE.width - 1, shape: SINGLE }];
  return { elapsed: 0, distance: 0, lift: 0, velocity: 0, gait: 0, obstacles, gapJitter: 0.12 };
}

function drawPixels(context: CanvasRenderingContext2D, rows: string[], x: number, y: number) {
  context.fillStyle = "#fff";
  rows.forEach((row, rowIndex) => {
    for (let column = 0; column < row.length; column++) {
      if (row[column] === "#") context.fillRect(x + column * 2, y + rowIndex * 2, 2, 2);
    }
  });
}

// Paint each shoe once, so tilting it never opens seams between the pixels.
const sprites = new Map<Record<string, string>, HTMLCanvasElement>();
function spriteFor(colors: Record<string, string>) {
  const cached = sprites.get(colors);
  if (cached) return cached;
  const sprite = document.createElement("canvas");
  sprite.width = SNEAKER[0].length * 2;
  sprite.height = SNEAKER.length * 2;
  const context = sprite.getContext("2d");
  if (context) {
    SNEAKER.forEach((row, rowIndex) => {
      for (let column = 0; column < row.length; column++) {
        const color = colors[row[column]];
        if (!color) continue;
        context.fillStyle = color;
        context.fillRect(column * 2, rowIndex * 2, 2, 2);
      }
    });
  }
  sprites.set(colors, sprite);
  return sprite;
}

function drawSneaker(context: CanvasRenderingContext2D, x: number, y: number, tilt: number, colors: Record<string, string>) {
  const sprite = spriteFor(colors);
  context.save();
  context.imageSmoothingEnabled = false;
  // Pivot around the toe so the heel lifts as the foot pushes off.
  context.translate(Math.round(x) + 30, Math.round(y) + sprite.height);
  context.rotate(tilt);
  context.drawImage(sprite, -30, -sprite.height);
  context.restore();
}

// Each shoe slides back along the ground for half the stride, then swings forward through the air.
function footAt(gait: number) {
  const phase = gait - Math.floor(gait);
  if (phase < 0.5) return { x: 9 - phase * 36, lift: 0, tilt: 0 };
  const swing = (phase - 0.5) * 2;
  return { x: -9 + swing * 18, lift: Math.sin(swing * Math.PI) * 8, tilt: Math.cos(swing * Math.PI * 0.9) * 0.4 };
}

function drawScene(canvas: HTMLCanvasElement, run: ReturnType<typeof createRun>, running: boolean) {
  const context = canvas.getContext("2d");
  if (!context) return;

  context.clearRect(0, 0, canvas.width, HEIGHT);
  if (run.distance > 0) {
    context.fillStyle = "#ffffff42";
    const offset = Math.round(run.distance) % 72;
    for (let x = -offset; x < canvas.width; x += 72) {
      context.fillRect(x, HEIGHT - 2, 7, 1);
      context.fillRect(x + 19, HEIGHT - 4, 2, 1);
    }
  }
  for (const { x, shape } of run.obstacles) {
    if (x < canvas.width && x + shape.width > 0) {
      drawPixels(context, shape.rows, Math.round(x), HEIGHT - shape.height);
    }
  }

  const ground = HEIGHT - SNEAKER.length * 2 - Math.round(run.lift);
  let far = { x: 8, lift: 0, tilt: 0 };
  let near = { x: -4, lift: 0, tilt: 0 };
  if (run.lift > 0) {
    far = { x: 7, lift: 4, tilt: -0.2 };
    near = { x: -4, lift: 0, tilt: 0.14 };
  } else if (running) {
    far = footAt(run.gait + 0.5);
    near = footAt(run.gait);
  }
  drawSneaker(context, SHOE_X + far.x, ground - far.lift - 2, far.tilt, FAR);
  drawSneaker(context, SHOE_X + near.x, ground - near.lift, near.tilt, NEAR);
}

function readBest() {
  try {
    const saved = Number(localStorage.getItem(BEST_KEY));
    return Number.isSafeInteger(saved) && saved > 0 ? saved : 0;
  } catch {
    return 0;
  }
}

export function SneakerRunner() {
  const [phase, setPhase] = useState<"ready" | "running" | "over">("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Store physics outside React state. Only the visible score and phase rerender.
  const run = useRef(createRun());

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;

    function resize(surface: HTMLCanvasElement) {
      const width = surface.clientWidth;
      if (!width || width === surface.width) return;

      surface.width = width;
      if (run.current.elapsed === 0) {
        run.current.obstacles[0].x = width - SINGLE.width - 1;
      }
      drawScene(surface, run.current, false);
    }

    resize(surface);
    const observer = new ResizeObserver(() => resize(surface));
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface || phase === "over") return;

    if (phase === "ready") {
      drawScene(surface, run.current, false);
      const frame = requestAnimationFrame(() => setBest(record => Math.max(record, readBest())));
      return () => cancelAnimationFrame(frame);
    }

    let frame: number;
    let previousTime: number | undefined;
    let shownScore = 0;

    const tick = (time: number) => {
      const dt = previousTime === undefined || document.hidden ? 0 : Math.min((time - previousTime) / 1000, 0.032);
      previousTime = time;
      const current = run.current;
      current.elapsed += dt;
      const points = Math.floor(current.elapsed * 10);
      current.velocity -= 780 * dt;
      current.lift = Math.max(0, current.lift + current.velocity * dt);
      const baseSpeed = Math.min(310, 110 + surface.width * 0.15);
      const speed = baseSpeed + Math.min(165, points);
      const travel = speed * dt;
      current.distance += travel;
      if (current.lift === 0 && current.velocity <= 0) {
        current.velocity = 0;
        current.gait += Math.min(3.7, speed / 80) * dt;
      }

      for (const obstacle of current.obstacles) obstacle.x -= travel;

      const last = current.obstacles[current.obstacles.length - 1];
      // Keep enough time between jumps even as the track speeds up.
      const recovery = Math.max(0.74, 1.02 - points * 0.0024) + current.gapJitter;
      if (last.x + last.shape.width + speed * recovery <= surface.width) {
        const choices = OBSTACLES.filter(shape => shape.minScore <= points && shape !== last.shape);
        const shape = choices[Math.floor(Math.random() * choices.length)];
        current.obstacles.push({ x: surface.width, shape });
        current.gapJitter = Math.random() * 0.24;
      }
      if (current.obstacles.length > 1 && current.obstacles[0].x + current.obstacles[0].shape.width < 0) {
        current.obstacles.shift();
      }

      if (points !== shownScore) {
        shownScore = points;
        setScore(points);
      }

      const hitObstacle = current.obstacles.some(({ x, shape }) =>
        x < SHOE_X + 34 && x + shape.width > SHOE_X + 6 && current.lift < shape.height - 4
      );

      drawScene(surface, current, !hitObstacle);
      if (hitObstacle) {
        const saved = readBest();
        const record = Math.max(best, points, saved);
        setBest(record);
        try {
          if (record > saved) localStorage.setItem(BEST_KEY, String(record));
        } catch {
          // The current session can still track a best score.
        }
        play("crash");
        setPhase("over");
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [best, phase]);

  function start() {
    if (phase !== "running") {
      run.current = createRun(canvas.current?.width);
      setScore(0);
      setPhase("running");
    } else if (run.current.lift === 0) {
      run.current.velocity = 250;
      play("jump");
    }
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && phase !== "ready") {
      event.preventDefault();
      run.current = createRun(canvas.current?.width);
      setScore(0);
      setPhase("ready");
    }
    if (event.key === " " || event.key === "ArrowUp") {
      event.preventDefault();
      if (!event.repeat) start();
    }
  }

  return (
    <div className={styles.runner}>
      <button type="button" aria-describedby="footer-game-instructions" onClick={start} onKeyDown={handleKey}>
        <span className={styles.labels}>
          <span>{phase === "ready" ? "Play Sneaker Run" : phase === "running" ? "Jump" : "Play again"}</span>
          <span aria-hidden="true">{score} <span className={styles.best}>Best {best}</span></span>
        </span>
        <canvas ref={canvas} className={styles.scene} width={DEFAULT_WIDTH} height={HEIGHT} aria-hidden="true" />
      </button>
      <span id="footer-game-instructions" className="sr-only">Tap or press Space or Arrow Up to jump over code symbols. Press Escape to reset.</span>
      <span className="sr-only" role="status">{phase === "over" ? `Run over. Score ${score}. Best ${best}.` : ""}</span>
    </div>
  );
}
