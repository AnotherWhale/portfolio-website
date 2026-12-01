import { useEffect, useRef } from "react";
import Navbar from "../../components/Navbar";
import { simulationRoute } from "../../projectRoutes";
import SimulationIcon from "./SimulationIcon";
import { legacyDepotProjectIds, simulationIntro, simulationProjects, type Architecture, type SimulationFlow, type SimulationProject, type SimulationProjectId } from "./projects";
import "./simulation.css";

const paperSections = {
  problem: "Operational problem",
  approach: "Modeling approach",
  adaptation: "Adapting the model to three depots",
  architecture: "System architecture",
  analysis: "Analysis and outcomes",
} as const;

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

function ProcessFlow({ flows }: { flows: readonly SimulationFlow[] }) {
  return (
    <figure className="simulation-process" aria-labelledby="simulation-process-title">
      <figcaption id="simulation-process-title">Process flow</figcaption>
      <div className="simulation-flow-paths">
        {flows.map(({ title, steps }) => (
          <div className="simulation-flow-path" key={title}>
            <h3>{title}</h3>
            <ol>
              {steps.map(([name, detail]) => (
                <li key={name}><strong>{name}</strong><p>{detail}</p></li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </figure>
  );
}

function PaperContent({ project }: { project: SimulationProject }) {
  const { problem, approach, adaptations, diagrams, measurement } = project;
  const sections = Object.entries(paperSections).filter(([id]) => id !== "adaptation" || adaptations);

  function goToSection(id: string) {
    const target = document.getElementById(`simulation-${id}`);
    if (!target) return;
    const headerHeight = document.querySelector(".portfolio-header")?.getBoundingClientRect().height ?? 0;
    target.focus({ preventScroll: true });
    window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top - headerHeight - 16);
  }

  return (
    <>
      <nav className="simulation-paper-contents" aria-label="Case study contents">
        <h2>Contents</h2>
        <ul>
          {sections.map(([id, label]) => (
            <li key={id}><button type="button" onClick={() => goToSection(id)}>{label}</button></li>
          ))}
        </ul>
      </nav>
      <section className="simulation-detail-section" aria-labelledby="simulation-problem">
        <h2 id="simulation-problem" tabIndex={-1}>{paperSections.problem}</h2>
        <p>{problem}</p>
      </section>
      <section className="simulation-detail-section" aria-labelledby="simulation-approach">
        <h2 id="simulation-approach" tabIndex={-1}>{paperSections.approach}</h2>
        <p>{approach}</p>
        <ProcessFlow flows={project.flows} />
      </section>
      {adaptations && (
        <section className="simulation-detail-section" aria-labelledby="simulation-adaptation">
          <h2 id="simulation-adaptation" tabIndex={-1}>{paperSections.adaptation}</h2>
          <dl className="simulation-adaptations">
            {adaptations.map(([name, detail]) => (
              <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>
            ))}
          </dl>
        </section>
      )}
      <section className="simulation-detail-section" aria-labelledby="simulation-architecture">
        <h2 id="simulation-architecture" tabIndex={-1}>{paperSections.architecture}</h2>
        {diagrams.map(diagram => (
          <div className="simulation-model" key={diagram.label}>
            {diagrams.length > 1 && <h3>{diagram.label}</h3>}
            <ModelArchitecture diagram={diagram} />
          </div>
        ))}
      </section>
      <section className="simulation-detail-section" aria-labelledby="simulation-analysis">
        <h2 id="simulation-analysis" tabIndex={-1}>{paperSections.analysis}</h2>
        <p>{measurement}</p>
      </section>
    </>
  );
}

export default function SimulationPages({ projectId }: { projectId?: string }) {
  const resolvedId = projectId && legacyDepotProjectIds.has(projectId) ? "container-depots" : projectId;
  const project = simulationProjects.find(({ id }) => id === resolvedId);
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
        {(project || missing) && <a className="simulation-back-link" href={simulationRoute}>All simulation projects</a>}
        {project ? (
          <article className="simulation-paper">
            <header className="simulation-paper-header">
              <div className="simulation-title">
                <SimulationIcon id={project.id} className="simulation-title-icon" />
                <h1 tabIndex={-1} ref={heading}>{title}</h1>
              </div>
              <p className="simulation-paper-context">{project.context}</p>
              <p>{project.description}</p>
            </header>
            <PaperContent project={project} />
          </article>
        ) : (
          <>
            <header className="portfolio-work-intro">
              <h1 tabIndex={-1} ref={heading}>{title}</h1>
              <p>{missing ? "Choose a case study from the simulation index." : simulationIntro}</p>
            </header>
            {!missing && (
              <ul className="simulation-catalogue" aria-label="Simulation case studies">
                {simulationProjects.map(({ id, title: projectTitle, summary, flows }) => (
                  <li key={id}>
                    <a href={`${simulationRoute}/${id}`} aria-labelledby={`simulation-card-${id}`}>
                      <div className="simulation-card-title">
                        <SimulationIcon id={id} className="simulation-card-icon" />
                        <h2 id={`simulation-card-${id}`}>{projectTitle}</h2>
                      </div>
                      <p>{summary}</p>
                      <ul className="simulation-card-flow" aria-label="Process paths">
                        {flows.map(({ title: path }) => <li key={path}>{path}</li>)}
                      </ul>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </>
  );
}
