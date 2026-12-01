import { simulationRoute, simulationSection } from "../../projectRoutes";
import { simulationIntro, simulationProjects } from "./projects";
import SimulationIcon from "./SimulationIcon";

export default function SimulationSection() {
  return (
    <section className="portfolio-wrap portfolio-section portfolio-work-summary" id={simulationSection} aria-labelledby="simulation-heading">
      <div>
        <h2 className="portfolio-heading" id="simulation-heading">Simulation</h2>
        <p>{simulationIntro}</p>
        <a className="portfolio-button portfolio-button-secondary" href={simulationRoute}>View simulation projects</a>
      </div>
      <ul className="portfolio-field-index">
        {simulationProjects.map(({ id, title, summary }) => (
          <li key={id}>
            <a className="portfolio-field-link" href={`${simulationRoute}/${id}`}>
              <SimulationIcon id={id} className="portfolio-field-icon" />
              <span className="portfolio-field-copy">
                <strong>{title}</strong>
                <span>{summary}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
