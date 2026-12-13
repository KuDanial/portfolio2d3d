import { moreProjects } from "../../content/portfolio";
import { Icon } from "../shared/icon";

export function MoreProjects() {
  return (
    <div className="more-projects" data-text-reveal="copy">
      <h3>More work</h3>
      <ul>
        {moreProjects.map(({ name, detail, href }) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noreferrer">
              <strong>{name} <Icon name="diagonal" /></strong>
              <span>{detail}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
