import { profile } from "../../content/portfolio";

export function HeroTitle() {
  return (
    <div className="hero-title-layers">
      <h1 className="hero-heading" id="hero-title" data-text-reveal="replay">
        <span className="hero-name" aria-hidden="true">
          {[...profile.shortName.toUpperCase()].map((letter, index) => <span className="hero-letter" key={index}>{letter}</span>)}
        </span>
        <span className="sr-only">{profile.shortName}, {profile.name}</span>
      </h1>
    </div>
  );
}
