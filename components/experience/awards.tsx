import { awards } from "../../content/portfolio";

export function Awards() {
  return (
    <div className="awards">
      <h3 data-text-reveal="copy">Awards</h3>
      <ul>
        {awards.map(({ year, title, event }) => (
          <li key={title} data-text-reveal="copy">
            <span className="award-year">{year}</span>
            <span>
              <strong>{title}</strong>
              <span className="award-event">{event}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
