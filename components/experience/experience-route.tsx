import type { CSSProperties } from "react";
import { experience } from "../../content/portfolio";
import { experiencePath, experiencePathSize, experienceWaypoints } from "./experience-path";
import { Awards } from "./awards";
import { SectionTitle } from "../shared/section-title";

const { width, height } = experiencePathSize;
const route = experiencePath(width, height);

const skillIcons = {
  React: { color: "#087d9a", art: <><ellipse cx="12" cy="12" rx="10.5" ry="4.1" /><ellipse cx="12" cy="12" rx="10.5" ry="4.1" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10.5" ry="4.1" transform="rotate(120 12 12)" /><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" /></> },
  Website: { color: "#2268ad", art: <><rect x="2.5" y="4" width="19" height="16" rx="2" /><path d="M2.500 9h19M6 6.500h.01M9 6.500h.01M9.500 12 7 14.500 9.500 17m5-5 2.500 2.500-2.500 2.500" /></> },
  Video: { color: "#b3402f", art: <><rect x="2.5" y="5" width="19" height="14" rx="3.5" fill="currentColor" stroke="none" /><path d="m10 9 5.500 3-5.500 3z" fill="white" stroke="none" /></> },
  Marketing: { color: "#8a6410", art: <path d="M4 10v4h3l9 4.500v-13L7 10H4Zm3.500 4.500L9 20h2.500l-1-4M19 9.500q2 2.500 0 5" /> },
  Java: { color: "#b4571c", art: <path d="M5 11h11v4q0 4-4 4H9q-4 0-4-4v-4Zm11 1.500h2q2 0 2 2t-2 2h-2.300M4 22h14M8.500 8q-1.500-1.500 0-3t0-3m4 6q-1.500-1.500 0-3t0-3" /> },
  "C++": { color: "#2b5f9e", art: <text x="-.5" y="17" fill="currentColor" stroke="none" fontSize="13" fontWeight="800" letterSpacing="-1">C++</text> },
  SQL: { color: "#31678d", art: <><ellipse cx="12" cy="5.5" rx="7" ry="3" /><path d="M5 5.5v13c0 4 14 4 14 0v-13M5 12c0 4 14 4 14 0" /></> },
  PHP: { color: "#5a61a3", art: <><ellipse cx="12" cy="12" rx="11.300" ry="7" /><text x="4.300" y="15" fill="currentColor" stroke="none" fontSize="8.500" fontWeight="800">php</text></> },
  Android: { color: "#2f8a52", art: <><path d="M3 17.500a9 9 0 0 1 18 0Z" fill="currentColor" stroke="none" /><path d="m6.500 10-2-3.300m13 3.300 2-3.300" /><path d="M8.500 13.800h.01m6.980 0h.01" stroke="white" strokeWidth="2" /></> },
};

export function ExperienceRoute() {
  return (
    <section className="experience wrap" id="experience" aria-labelledby="experience-title">
      <header>
        <p className="section-label" data-text-reveal="copy">Work &amp; study</p>
        <SectionTitle id="experience-title" lines={[{ text: "Experience", accent: "." }]} />
      </header>

      <div className="experience-map">
        <svg className="experience-map-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" fill="none">
          <defs>
            <mask id="experience-route-mask">
              <path className="experience-route-reveal" d={route} />
            </mask>
            <clipPath id="experience-mobile-clip">
              <rect className="experience-mobile-reveal" />
            </clipPath>
          </defs>
          <path className="experience-track" d={route} vectorEffect="non-scaling-stroke" />
          <path className="experience-trace" d={route} vectorEffect="non-scaling-stroke" mask="url(#experience-route-mask)" />
        </svg>
        <div className="experience-plane" aria-hidden="true">
          <svg viewBox="0 0 32 32" strokeLinecap="round" strokeLinejoin="round">
            <path fill="#fffdf3" d="M29 14.2a2 2 0 0 1 0 3.6l-8 .5-7 11.2h-3l3.8-11-7-.4-3.3 4.4H2l1.8-6.5L2 9.5h2.5l3.3 4.4 7-.4-3.8-11h3l7 11.2Z" />
            <path fill="none" d="M26.3 15.3v1.4" />
          </svg>
        </div>

        <ol className="experience-stops">
          {experience.map(({ period, title, place, detail, skills }, index) => (
            <li
              className="experience-stop"
              data-flight-stop
              key={title}
              style={{ "--stop-offset": 1 - experienceWaypoints[index].x / width } as CSSProperties}
            >
              <span className="experience-waypoint" aria-hidden="true" />
              <article className="experience-entry">
                <p className="experience-period">{period}</p>
                <h3 aria-label={title}>
                  {title.split(" ").map((word, wordIndex) => (
                    <span className="experience-word" aria-hidden="true" key={wordIndex}>
                      <span style={{ "--word-index": wordIndex } as CSSProperties}>{word}{" "}</span>
                    </span>
                  ))}
                </h3>
                <p className="experience-place">{place}</p>
                <p className="experience-detail">{detail}</p>
                <ul className="experience-skills" aria-label="Skills">
                  {skills.map((name, skillIndex) => (
                    <li key={name} style={{ "--skill-index": skillIndex } as CSSProperties}>
                      <span className="experience-skill">
                        <svg style={{ color: skillIcons[name].color }} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          {skillIcons[name].art}
                        </svg>
                        <span>{name}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
      <Awards />
    </section>
  );
}
