import { useEffect, useRef, useState } from "react";
import Navbar from "../../components/Navbar";
import { simulationRoute } from "../../projectRoutes";
import SimulationIcon from "./SimulationIcon";
import { simulationIntro, simulationProjects, type Architecture, type SimulationProjectId, type SimulationStep } from "./projects";
import "./simulation.css";

function SimulationNavigation({ active }: { active?: SimulationProjectId }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const project = simulationProjects.find(({ id }) => id === active);

  return (
    <div className="simulation-browse">
      <details className="portfolio-wrap simulation-browse-menu" ref={disclosure}
        onBlur={event => {
          if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
            event.currentTarget.open = false;
          }
        }}
        onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.stopPropagation();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}>
        <summary>
          <span className="simulation-browse-context">
            {project && <SimulationIcon id={project.id} className="simulation-small-icon" />}
            <strong>{project?.title ?? "Simulation"}</strong>
          </span>
          <span>Browse projects</span>
        </summary>
        <nav aria-label="Simulation projects" onClick={event => {
          if (event.target instanceof Element && event.target.closest("a") && disclosure.current) disclosure.current.open = false;
        }}>
          <ul>
            <li><a href={simulationRoute} aria-current={active === undefined ? "page" : undefined}>All simulation projects</a></li>
            {simulationProjects.map(({ id, title }) => (
              <li key={id}>
                <a href={`${simulationRoute}/${id}`} aria-current={id === active ? "page" : undefined}>
                  <SimulationIcon id={id} className="simulation-small-icon" />
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    </div>
  );
}

function ModelArchitecture({ diagram }: { diagram: Architecture }) {
  const { label, inputs, components, outputs } = diagram;
  return (
    <figure className="simulation-architecture" aria-label={label}>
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
            <li key={name}><strong>{name}</strong><p>{detail}</p></li>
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
  );
}

function ModelWalkthrough({ flow }: { flow: readonly [SimulationStep, ...SimulationStep[]] }) {
  const [step, setStep] = useState(0);
  const [, event, detail] = flow[step];
  return (
    <section className="simulation-detail-section" aria-labelledby="simulation-flow-heading">
      <h2 id="simulation-flow-heading">How the model works</h2>
      <div className="simulation-walkthrough">
        <ol className="simulation-stages">
          {flow.map(([name], index) => (
            <li key={name}>
              <button type="button" aria-pressed={step === index} onClick={() => setStep(index)}>{name}</button>
            </li>
          ))}
        </ol>
        <div className="simulation-stage-detail" aria-live="polite" aria-atomic="true">
          <h3>{event}</h3>
          <p>{detail}</p>
        </div>
      </div>
    </section>
  );
}

export default function SimulationPages({ projectId }: { projectId?: string }) {
  const project = simulationProjects.find(({ id }) => id === projectId);
  const heading = useRef<HTMLHeadingElement>(null);
  const missing = Boolean(projectId && !project);
  const title = project?.title ?? (missing ? "Simulation project unavailable" : "Simulation");

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} · Mustafa Turner`;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => { document.title = previousTitle; };
  }, [projectId, title]);

  return (
    <>
      <Navbar route={simulationRoute} sectionNavigation={<SimulationNavigation key={projectId} active={project?.id} />} />
      <main className="portfolio-wrap portfolio-work">
        <header className="portfolio-work-intro simulation-page-intro">
          {(project || missing) && <a className="simulation-back-link" href={simulationRoute}>All simulation projects</a>}
          <div className="simulation-title">
            {project && <SimulationIcon id={project.id} className="simulation-title-icon" />}
            <h1 tabIndex={-1} ref={heading}>{title}</h1>
          </div>
          <p>{project?.description ?? (missing ? "Choose a case study from the simulation index." : simulationIntro)}</p>
        </header>
        {project ? (
          <>
            <ModelWalkthrough key={project.id} flow={project.flow} />
            <section className="simulation-detail-section" aria-labelledby="simulation-architecture-heading">
              <h2 id="simulation-architecture-heading">System architecture</h2>
              {project.diagrams.map(diagram => (
                <div className="simulation-model" key={diagram.label}>
                  {project.diagrams.length > 1 && <h3>{diagram.label}</h3>}
                  <ModelArchitecture diagram={diagram} />
                </div>
              ))}
            </section>
            <section className="simulation-detail-section" aria-labelledby="simulation-measurement-heading">
              <h2 id="simulation-measurement-heading">What the model measures</h2>
              <p>{project.measurement}</p>
            </section>
          </>
        ) : !missing && (
          <ul className="simulation-catalogue" aria-label="Simulation case studies">
            {simulationProjects.map(({ id, title: projectTitle, summary, flow }) => (
              <li key={id}>
                <a href={`${simulationRoute}/${id}`} aria-labelledby={`simulation-card-${id}`}>
                  <div className="simulation-card-title">
                    <SimulationIcon id={id} className="simulation-card-icon" />
                    <h2 id={`simulation-card-${id}`}>{projectTitle}</h2>
                  </div>
                  <p>{summary}</p>
                  <ol className="simulation-card-flow" aria-label="Model stages">
                    {flow.map(([stage]) => <li key={stage}>{stage}</li>)}
                  </ol>
                </a>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
