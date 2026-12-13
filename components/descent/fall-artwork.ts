import { asset } from "../../content/asset";
import { portrait } from "../../content/portfolio";

export const canvasWidth = 520;
export const canvasHeight = Math.round(canvasWidth * portrait.height / portrait.width);
export const canvasPad = 46;
// Head and hand positions are normalized to each sprite. The yo-yo uses the same hand coordinates.
const release = { name: "release", src: asset("/images/danny-release.webp"), head: 0.446, hand: [0.242, 0.4705], string: 56, swing: -9 } as const;
const glide = { name: "glide", src: asset("/images/danny-glide.webp"), head: 0.174, hand: [0.101, 0.648], string: 60, swing: 15 } as const;
const bank = { name: "bank", src: asset("/images/danny-bank.webp"), head: 0.275, hand: [0.226, 0.658], string: 52, swing: -10 } as const;
export const poses = [
  { name: "seated", src: "", head: 0.515, hand: [0.0838, 0.357], string: 46, swing: 0 },
  release,
  glide,
  { name: "roll", src: asset("/images/danny-roll.webp"), head: 0.70, hand: [0.185, 0.373], string: 66, swing: -14 },
  { ...glide, swing: 5 },
  { ...release, swing: -16 },
  bank,
  // The bank artwork again: the figure is turned over instead of redrawn.
  { ...bank, name: "tumble", swing: 8 },
  { ...glide, swing: 9 },
  { name: "landing", src: asset("/images/danny-landing.webp"), head: 0.555, hand: [0.0625, 0.362], string: 45, swing: -25 },
] as const;

// One somersault, in degrees: over onto the back, a hang upside down, then around to upright.
const upsideDown = -165;
export function somersaultAt(from: number, progress: number) {
  if (poses[from].name === "bank") return upsideDown * progress;
  if (poses[from].name === "tumble") return upsideDown + (-360 - upsideDown) * progress;
  return 0;
}

export const expressionScale = { seated: 0, release: 0.10, glide: 0, roll: 0.13, bank: 0.15, tumble: 0.07, landing: 0 };
type ArtPlacement = { image: HTMLImageElement; offsetY: number; headShift: number };
export const baselineOffset = (index: number) => poses[index].name === "landing" ? 0.064 : 0;

const clampUnit = (value: number) => Math.max(0, Math.min(1, value));

// Let the upper body lead the legs during a pose change. A soft band keeps
// the two silhouettes from appearing as two people across the entire frame.
export function poseBlend(progress: number, height: number, bandWidth: number) {
  const mixture = clampUnit((progress - height * (1 - bandWidth)) / bandWidth);
  return mixture * mixture * (3 - 2 * mixture);
}

// Let the upper torso flex while the shoes hold their positions.
export function bendAt(height: number, amount: number) {
  const weight = clampUnit((0.68 - height) / 0.58);
  return amount * weight * weight * (3 - 2 * weight);
}

// Trace only the person at the seated handoff, where the original illustration
// includes chair pixels behind the shoulders, hands, and between the legs.
export const seatedCutout = "M490 0H690V175L655 190L628 235L645 264L720 293L770 318L810 368L838 405L880 440L915 480L990 488L1028 560L1018 615L960 662L930 645L930 545L885 540L845 552L832 590L832 650L870 662L942 690L978 740L988 860L1012 960L1021 1060L1034 1160L1012 1260L1098 1338V1372H840L805 1302L790 1200L815 1140L772 1020L780 1000L743 940L732 900L725 860L690 820L640 790L580 783L520 795L480 825L462 870L455 920L437 965L446 1000L437 1060L440 1095L412 1195L412 1250L300 1288H228V1250L290 1185L285 1120L256 1060L290 960L236 880L245 810L262 740L300 680L350 658L400 650L396 525L345 545L325 500L255 526L200 490L170 420L130 465L95 496L48 420L60 375L150 333L190 358L255 420L305 383L340 333L380 298L440 273L505 260L525 245L518 195L490 170Z";

export function paintPortrait(
  context: CanvasRenderingContext2D,
  from: ArtPlacement,
  to: ArtPlacement,
  silhouette: Path2D,
  cutSeated: boolean,
  progress: number,
  bend: number,
  bandWidth: number,
) {
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvasWidth + 2 * canvasPad, canvasHeight);

  function paint({ image, offsetY, headShift }: ArtPlacement, incoming: boolean) {
    context.save();
    if (cutSeated && !incoming) {
      context.setTransform(canvasWidth / portrait.width, 0, 0, canvasHeight / portrait.height, canvasPad, 0);
      context.clip(silhouette);
    }
    const shiftY = offsetY * canvasHeight;
    const flex = headShift + (cutSeated && !incoming ? 0 : bend);
    if (progress === 0 && flex === 0) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(image, canvasPad, shiftY, canvasWidth, canvasHeight);
      context.restore();
      return;
    }

    context.globalCompositeOperation = incoming ? "lighter" : "source-over";
    const ratio = image.naturalHeight / canvasHeight;
    // Horizontal bands let the silhouette bend and blend without stretching the whole sprite.
    const band = progress === 0 ? 28 : 10;
    for (let top = 0; top < canvasHeight; top += band) {
      const height = Math.min(band, canvasHeight - top);
      const row = top / canvasHeight;
      const blend = poseBlend(progress, (top + height / 2) / canvasHeight, bandWidth);
      const alpha = incoming ? blend : 1 - blend;
      if (alpha < 0.004) continue;
      const sourceTop = Math.max(0, top - shiftY);
      const drawTop = Math.max(top, shiftY);
      const drawHeight = Math.min(top + height - drawTop, canvasHeight - sourceTop);
      if (drawHeight <= 0) continue;
      context.globalAlpha = alpha;
      const shift = bendAt(row, flex);
      const shear = (bendAt((top + height) / canvasHeight, flex) - shift) / height;
      context.setTransform(1, 0, shear, 1, canvasPad + shift - shear * top, 0);
      context.drawImage(image, 0, sourceTop * ratio, image.naturalWidth, drawHeight * ratio, 0, drawTop, canvasWidth, drawHeight);
    }
    context.restore();
  }

  paint(from, false);
  if (progress > 0) paint(to, true);
}
