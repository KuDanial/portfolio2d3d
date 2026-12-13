import { asset } from "../../content/asset";
import { profile } from "../../content/portfolio";
import { Icon } from "../shared/icon";
import { SectionTitle } from "../shared/section-title";
import { BackToTop } from "./back-to-top";
import { SneakerRunner } from "./sneaker-runner";

export function ContactFooter() {
  return (
    <footer className="footer" id="contact" aria-labelledby="contact-title">
      <div className="sky-backdrop sky-footer" aria-hidden="true">
        <div className="sky-clouds sky-clouds-twilight">
          <span /><span /><span />
        </div>
      </div>
      <div className="wrap">
        <header>
          <p className="section-label" data-text-reveal="copy">Get in touch</p>
          <SectionTitle id="contact-title" lines={[{ text: "Let’s build" }, { text: "something", accent: ".", className: "footer-underline" }]} />
        </header>
        <div className="fall-landing" aria-hidden="true" hidden>
          <div className="fall-ground" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fall-splash" src={asset("/images/landing-splash.webp")} alt="" width={760} height={176} loading="lazy" />
        </div>
        <div className="footer-end">
          <a href={`mailto:${profile.email}`}>{profile.email} <Icon name="diagonal" /></a>
          <div className="footer-socials">
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub <Icon name="diagonal" /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <Icon name="diagonal" /></a>
            <a href={profile.resume} download>Resume <Icon name="down" /></a>
          </div>
          <BackToTop />
          <SneakerRunner />
        </div>
      </div>
    </footer>
  );
}
