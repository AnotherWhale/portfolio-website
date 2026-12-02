import FeaturedProject from "./components/FeaturedProject";
import FieldSystemIcon from "./components/FieldSystemIcon";
import WaveBand from "./components/WaveBand";
import RoutingPreview from "./features/mpvrpcd/RoutingPreview";
import ProjectPreview from "./features/pso-sa/ProjectPreview";
import SimulationSection from "./features/simulation/SimulationSection";
import berdayaBooking from "./assets/berdaya-booking.webp";
import ruangTanpaNamaHomepage from "./assets/ruang-tanpa-nama-homepage.webp";
import { fieldSystemCategories, fieldSystemsRoute, routingLabRoute, simulationRoute, visualizerRoute, webProjectsSection } from "./projectRoutes";

const contactEmail = "mustafaturner@me.com";

const fieldSystemDescriptions = {
  "fleet-tracking": "Trailer positions and device history",
  "crane-positioning": "Local ranging and operator displays",
  "gnss-corrections": "Base stations, rovers, and RTCM streams",
  "environmental-monitoring": "Weather stations and tide loggers",
};

const selectedProjects = [
  {
    category: "Simulation · AnyLogic",
    title: "Container depot simulation",
    summary: "I developed a reusable model for three depots and used one site model to compare existing and proposed yard layouts.",
    href: `${simulationRoute}/container-depots`,
    action: "Read the depot case study",
  },
  {
    category: "Field systems · GNSS",
    title: "Crane positioning",
    summary: "Local distance estimates feed an in-cab display. A browser dashboard monitors several cranes and shows past readings.",
    href: `${fieldSystemsRoute}/crane-positioning`,
    action: "Explore the crane system",
  },
  {
    category: "Research · Optimization",
    title: "Vehicle routing with cross-docking",
    summary: "A thesis on routing and split deliveries, with an interactive worked example and a benchmark replay.",
    href: routingLabRoute,
    action: "Open the routing lab",
  },
] as const;

const webProjects = [
  {
    name: "Ruang Tanpa Nama",
    href: "https://ruangtanpanama.com/",
    summary: "A community publishing and ticketing site with an editor dashboard and Midtrans checkout for paid events.",
    preview: ruangTanpaNamaHomepage,
    previewAlt: "Ruang Tanpa Nama homepage with navigation for events, books, and videos",
    stack: [
      ["Next.js, React, and TypeScript", "Public website and editor dashboard"],
      ["Content API", "Supplies event records and editorial content"],
      ["Midtrans", "Ticket checkout and payment notifications"],
    ],
    features: [
      "Browse events, archives, books, and videos.",
      "Register and pay for ticketed events.",
      "Manage events, venues, tickets, videos, quotes, and topics in the editor dashboard.",
    ],
  },
  {
    name: "Berdaya",
    href: "https://berdaya.life/",
    summary: "A psychology clinic platform with online booking, Midtrans payments, and a back office for psychologists and clinic staff.",
    preview: berdayaBooking,
    previewAlt: "Berdaya appointment booking page with a link to choose a psychologist",
    stack: [
      ["Next.js, React, and TypeScript", "Public website and clinic back office"],
      ["Laravel API", "Booking, scheduling, and clinic records"],
      ["Midtrans", "Online payments for individual bookings"],
    ],
    features: [
      "Browse psychologist profiles and book individual or corporate appointments.",
      "Manage availability and appointments in the back office.",
      "Maintain clinical notes and handle billing and psychologist payments.",
    ],
  },
] as const;

export default function Portfolio() {
  return (
    <main className="portfolio-home">
      <section className="portfolio-hero" aria-labelledby="portfolio-name">
        <div className="portfolio-wrap portfolio-intro">
          <p className="portfolio-role">Industrial engineer</p>
          <h1 id="portfolio-name">Mustafa Turner</h1>
          <p className="portfolio-description">I build simulation models for logistics operations and field systems for tracking, positioning, and environmental monitoring.</p>
          <div className="portfolio-actions">
            <a className="portfolio-button portfolio-button-primary" href="#selected-projects">See selected projects</a>
            <a className="portfolio-button portfolio-button-secondary" href="#contact">Contact me</a>
          </div>
        </div>
        <WaveBand />
      </section>

      <section className="portfolio-wrap portfolio-section" id="selected-projects" aria-labelledby="selected-projects-heading">
        <h2 className="portfolio-heading" id="selected-projects-heading">Selected projects</h2>
        <div className="portfolio-selected-grid">
          {selectedProjects.map(({ category, title, summary, href, action }) => (
            <article className="portfolio-selected-project" key={href}>
              <p className="portfolio-selected-category">{category}</p>
              <h3>{title}</h3>
              <p>{summary}</p>
              <a href={href}>{action}</a>
            </article>
          ))}
        </div>
      </section>

      <section className="portfolio-wrap portfolio-section" aria-labelledby="browse-work-heading">
        <h2 className="portfolio-heading" id="browse-work-heading">Browse all work</h2>
        <nav className="portfolio-browse-work" aria-label="Project categories">
          <a href="#simulation">Simulation</a>
          <a href="#projects">Research</a>
          <a href="#work">Field systems</a>
          <a href={`#${webProjectsSection}`}>Web projects</a>
        </nav>
      </section>

      <SimulationSection />

      <section className="portfolio-wrap portfolio-section" id="projects" aria-labelledby="projects-heading">
        <h2 className="portfolio-heading" id="projects-heading">Research</h2>
        <div className="portfolio-projects">
          <FeaturedProject
            title="Vehicle routing with cross-docking"
            description="Published thesis on routes, cross-dock inventory, and split deliveries. Includes a worked example and a benchmark replay."
            preview={<RoutingPreview />}
            demoHref={routingLabRoute}
            demoLabel="Open routing lab"
            sourceHref="https://github.com/AnotherWhale/VRPCD"
          />
          <FeaturedProject
            title="PSO–SA optimization"
            description="Interactive comparison of particle swarm optimization with and without simulated annealing."
            preview={<ProjectPreview />}
            demoHref={visualizerRoute}
            demoLabel="Open visualizer"
            sourceHref="https://github.com/AnotherWhale/PSO-SA"
          />
        </div>
      </section>

      <section className="portfolio-wrap portfolio-section portfolio-work-summary" id="work" aria-labelledby="work-heading">
        <div>
          <h2 className="portfolio-heading" id="work-heading">Field systems</h2>
          <p>System diagrams and technical notes for field hardware, data collection, and monitoring dashboards.</p>
          <a className="portfolio-button portfolio-button-secondary" href={fieldSystemsRoute}>View field systems</a>
        </div>
        <ul className="portfolio-field-index">
          {fieldSystemCategories.map(({ id, title }) => (
            <li key={id}>
              <a className="portfolio-field-link" href={`${fieldSystemsRoute}/${id}`}>
                <FieldSystemIcon id={id} className="portfolio-field-icon" />
                <span className="portfolio-field-copy">
                  <strong>{title}</strong>
                  <span>{fieldSystemDescriptions[id]}</span>
                </span>
                <svg className="portfolio-field-chevron" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor"
                  strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 4 4 4-4 4" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="portfolio-wrap portfolio-section" id={webProjectsSection} aria-labelledby="web-projects-heading">
        <h2 className="portfolio-heading" id="web-projects-heading">Web projects</h2>
        <div className="portfolio-projects">
          {webProjects.map(({ name, href, preview, previewAlt, summary, stack, features }) => (
            <article className="portfolio-web-project" key={name}>
              <div className="portfolio-web-preview">
                <img src={preview} alt={previewAlt} width={1440} height={1000} loading="lazy" decoding="async" />
              </div>
              <div className="portfolio-web-copy">
                <h3><a href={href} aria-label={`Visit ${name}`}>{name}</a></h3>
                <p>{summary}</p>
                <details className="portfolio-web-details">
                  <summary>System architecture</summary>
                  <h4>Technology stack</h4>
                  <ul className="work-architecture-nodes">
                    {stack.map(([label, detail]) => (
                      <li key={label}><strong>{label}</strong><span>{detail}</span></li>
                    ))}
                  </ul>
                  <h4>Features</h4>
                  <ul className="portfolio-web-features">
                    {features.map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                </details>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="portfolio-wrap portfolio-section portfolio-profile">
        <section className="portfolio-about" id="about" aria-labelledby="about-heading">
          <h2 className="portfolio-heading" id="about-heading">About</h2>
          <p>I’m an industrial engineer with a master’s degree from Universitas Indonesia. My work spans port and container depot simulation, vehicle routing research, and field systems.</p>
        </section>
        <section className="portfolio-contact" id="contact" aria-labelledby="contact-heading">
          <h2 className="portfolio-heading" id="contact-heading">Contact</h2>
          <a className="portfolio-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </section>
      </div>
    </main>
  );
}
