import Image from "next/image";
import { asset } from "../../content/asset";
import { portrait } from "../../content/portfolio";
import { HeroYoyo } from "./hero-yoyo";

export function HeroCharacter() {
  return (
    <div className="hero-character">
      <div className="character-frame" style={{ aspectRatio: `${portrait.width} / ${portrait.height}` }}>
        <Image
          className="hero-seated-art"
          src={portrait.src}
          alt={portrait.alt}
          width={portrait.width}
          height={portrait.height}
          preload
          unoptimized
          draggable={false}
        />
        <Image
          className="hero-empty-chair"
          src={asset("/images/danny-empty-chair.webp")}
          alt=""
          width={720}
          height={1002}
          loading="eager"
          unoptimized
          draggable={false}
        />
        <HeroYoyo />
      </div>
    </div>
  );
}
