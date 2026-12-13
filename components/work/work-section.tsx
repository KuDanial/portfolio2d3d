import { projects } from "../../content/portfolio";
import { SectionTitle } from "../shared/section-title";
import { MoreProjects } from "./more-projects";
import { ProjectPostcards } from "./project-postcards";

export function WorkSection() {
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <header className="section-heading">
          <SectionTitle id="work-title" lines={[{ text: "Selected work", accent: "." }]} />
          <p data-text-reveal="copy">Two web platforms and a mobile app, made for people in Malaysia.</p>
        </header>
        <ProjectPostcards projects={projects} />
        <MoreProjects />
      </div>
    </section>
  );
}
