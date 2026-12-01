import { simulationSection } from "../../projectRoutes";
import { simulationProjects } from "./projects";
import "./simulation.css";

export default function SimulationSection() {
  return (
    <section className="portfolio-wrap portfolio-section simulation-section" id={simulationSection} aria-labelledby="simulation-heading">
      <h2 className="portfolio-heading" id="simulation-heading">Simulation</h2>
      <p className="simulation-intro">I build discrete-event models in AnyLogic to study how arrivals, queues, and shared resources affect logistics operations.</p>
      <div className="simulation-projects">
        {simulationProjects.map(({ title, description, diagrams }, index) => (
          <article className="simulation-project" key={title}>
            <h3>{title}</h3>
            <p>{description}</p>
            {diagrams.map(({ label, inputs, components, outputs }, diagramIndex) => (
              <details className="simulation-disclosure" key={label} open={index === 0 && diagramIndex === 0}>
                <summary>{label}<span className="simulation-sr-only"> for {title}</span></summary>
                <figure className="simulation-architecture" aria-label={`${label} for ${title}`}>
                  <div className="simulation-interface">
                    <strong className="simulation-label">Inputs</strong>
                    <strong>{inputs[0]}</strong>
                    <p>{inputs[1]}</p>
                  </div>
                  <div className="simulation-connector">Configures</div>
                  <div className="simulation-boundary">
                    <strong className="simulation-label">AnyLogic model</strong>
                    <ul className="simulation-components">
                      {components.map(([name, detail]) => (
                        <li key={name}>
                          <strong>{name}</strong>
                          <p>{detail}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="simulation-connector">Reports</div>
                  <div className="simulation-interface">
                    <strong className="simulation-label">Outputs</strong>
                    <strong>{outputs[0]}</strong>
                    <p>{outputs[1]}</p>
                  </div>
                </figure>
              </details>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
