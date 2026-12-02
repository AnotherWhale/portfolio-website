import { useEffect, useRef } from "react";
import { fieldSystemCategories, fieldSystemsRoute } from "../projectRoutes";
import FieldSystemPreview, { type FieldSystemPreviewId } from "./FieldSystemPreview";
import Navbar from "./Navbar";
import FieldSystemIcon from "./FieldSystemIcon";
import "../features/simulation/simulation.css";

type Component = readonly [name: string, detail: string];
type Architecture = {
  inputs: readonly Component[];
  inputLink: string;
  system: string;
  components: readonly Component[];
  outputLink: string;
  outputs: readonly Component[];
};

type Project = {
  title: string;
  preview: FieldSystemPreviewId;
  repository?: string;
  summary: string;
  operation: string;
  architecture: Architecture;
};

const workGroups: { category: typeof fieldSystemCategories[number]; projects: Project[] }[] = [
  {
    category: fieldSystemCategories[0],
    projects: [{
      title: "FleetMon",
      preview: "fleetmon",
      summary: "A trailer tracking system. Small devices mounted on trailers send locations to a dashboard where fleet staff can see where each trailer was last reported and review its trips.",
      operation: "Dated installation records keep each trailer’s trip history intact when a tracker moves to another trailer. The dashboard shows when the tracker last checked in separately from when it last reported a location.",
      architecture: {
        inputs: [["Trailer-mounted ESP32 trackers", "GNSS positions, heartbeats, and device diagnostics"]],
        inputLink: "MQTT telemetry",
        system: "Raspberry Pi server",
        components: [["Ingestion and API", "Processes messages and associates them with dated installations"], ["SQLite", "Positions, vehicle assignments, and device history"]],
        outputLink: "API and live updates",
        outputs: [["React dashboard", "Fleet map, trip history, geofences, alerts, and device maintenance"]],
      },
    }],
  },
  {
    category: fieldSystemCategories[1],
    projects: [
      {
        title: "Crane Rover", repository: "crane-rover",
        preview: "crane-rover",
        summary: "A small computer mounted on each crane. It uses satellite positioning and readings from nearby units to estimate the distance between cranes.",
        operation: "Each unit calculates the distance to the nearest crane with a recent reading and adjusts the estimate for measurement uncertainty. This calculation runs locally, so it can continue if the monitoring dashboard is unavailable.",
        architecture: {
          inputs: [["GNSS receiver", "Position and fix quality over serial"], ["Correction source", "RTCM from TCP or NTRIP"], ["Other crane rovers", "Timestamped peer fixes over UDP"]],
          inputLink: "Receiver, corrections, and peer data",
          system: "Raspberry Pi rover",
          components: [["GNSS and RTCM workers", "Read fixes and relay corrections to the receiver"], ["UDP and ranging", "Broadcast local fixes and estimate nearest-peer separation"]],
          outputLink: "Local status and optional MQTT telemetry",
          outputs: [["In-cab display", "Reads the rover's HTTP status API"], ["Blynk or local dashboard", "Receives monitoring telemetry"]],
        },
      },
      {
        title: "Operator Dashboard", repository: "operator-dashboard",
        preview: "operator-dashboard",
        summary: "A touchscreen in the crane cab that shows the estimated distance to the nearest reporting crane.",
        operation: "The display compares the estimate with a configured distance limit. It shows separate messages when Wi-Fi is down, the reading is invalid, or a nearby crane has stopped reporting.",
        architecture: {
          inputs: [["Crane Rover", "Distance estimate, rover and peer IDs, fix states"], ["Installer", "Rover address and display threshold over serial"]],
          inputLink: "HTTP over Wi-Fi and serial configuration",
          system: "ESP32-S3 operator display",
          components: [["Display firmware", "Polls rover status and determines the display state"], ["Flash preferences", "Retain address and threshold across restarts"]],
          outputLink: "Partial screen updates",
          outputs: [["In-cab touchscreen", "Distance, threshold status, fix quality, or a fault state"]],
        },
      },
      {
        title: "RTK Dashboard", repository: "rtk-dashboard",
        preview: "rtk-dashboard",
        summary: "A browser dashboard that shows the locations and status of several cranes on one map. Staff can also look up earlier readings.",
        operation: "The service accepts messages from Crane Rover using its existing data format. It keeps individual recent readings and hourly summaries for longer periods.",
        architecture: {
          inputs: [["Crane rovers", "Existing batch telemetry over MQTT"], ["Peer broadcasts", "Optional UDP position and discovery messages"]],
          inputLink: "Local network",
          system: "Python monitoring service",
          components: [["MQTT and UDP listeners", "Ingest rover state and connection events"], ["SQLite", "Recent samples and hourly summaries"], ["HTTP service", "Serves live events and history"]],
          outputLink: "Server-sent events and HTTP queries",
          outputs: [["Browser dashboard", "Live map, per-rover status, and historical telemetry"]],
        },
      },
    ],
  },
  {
    category: fieldSystemCategories[2],
    projects: [
      {
        title: "RTKBox", repository: "rtkbox",
        preview: "rtkbox",
        summary: "A Raspberry Pi toolkit for improving satellite positioning. It can set up a fixed receiver that sends correction data or a mobile receiver that uses it.",
        operation: "The toolkit can also save raw readings for later analysis. Before a fixed receiver publishes to a public service, RTKBox checks that it is producing usable correction data.",
        architecture: {
          inputs: [["ZED-F9P receiver", "Serial observations or position messages"], ["Correction source", "TCP or NTRIP in rover mode"], ["Installer", "Mode selection through the local web panel or CLI"]],
          inputLink: "Serial, network, and configuration",
          system: "RTKBox on Raspberry Pi",
          components: [["Mode controller", "Selects base, rover, bridge, or recording"], ["RTKLIB stream tools", "Route or convert correction data"], ["Raw recorder", "Writes UBX observation files"]],
          outputLink: "Mode-specific outputs",
          outputs: [["TCP or NTRIP", "Correction stream in base mode"], ["ZED-F9P serial port", "Receives corrections in rover mode"], ["Receiver tools and files", "TCP configuration bridge and UBX recordings"]],
        },
      },
      {
        title: "RTCM Forwarder", repository: "rtcm-forwarder",
        preview: "rtcm-forwarder",
        summary: "A relay that takes positioning corrections from one satellite receiver and sends them to devices on the local network or to an online service.",
        operation: "The relay checks each correction message and passes on valid ones. It reconnects if the receiver is unplugged or the connection to the online service drops.",
        architecture: {
          inputs: [["GNSS receiver", "RTCM corrections and NMEA text over serial"], ["ESP32 configuration port", "Separate serial channel for diagnostics"]],
          inputLink: "USB serial",
          system: "Python forwarder on Raspberry Pi",
          components: [["RTCM parser", "Validates frames and separates binary corrections from text"], ["Network outputs", "Distribute corrections to TCP clients and NTRIP"], ["Serial console and logs", "Expose both serial ports and service status"]],
          outputLink: "Correction delivery and diagnostics",
          outputs: [["LAN clients", "Read the local TCP correction stream"], ["NTRIP caster", "Receives corrections for a mountpoint"], ["Browser console", "Inspect logs and exchange serial commands"]],
        },
      },
    ],
  },
  {
    category: fieldSystemCategories[3],
    projects: [
      {
        title: "Weather Station",
        preview: "weather-station",
        summary: "An outdoor station that measures wind, rainfall, temperature, humidity, and air pressure. A browser dashboard shows current conditions and past readings.",
        operation: "The station saves readings locally when Wi-Fi is down and sends them when it reconnects. The server recognizes repeat deliveries so a retry does not count the same rainfall twice.",
        architecture: {
          inputs: [["Wind and rain sensors", "Anemometer, direction vane, and rain gauge"], ["Atmospheric sensors", "Temperature, humidity, and pressure"]],
          inputLink: "Pulses, vane readings, and sensor measurements",
          system: "Station and server",
          components: [["ESP32-S3 firmware", "Samples sensors and queues undelivered observations in flash"], ["MQTT over Wi-Fi", "Carries readings and saved-record acknowledgements"], ["Python service and SQLite", "Validate, deduplicate, and store observations"]],
          outputLink: "Current conditions and historical data",
          outputs: [["React dashboard", "Live readings, trends, and coverage gaps"]],
        },
      },
      {
        title: "Tide Logger", repository: "tide-logger",
        preview: "tide-logger",
        summary: "A solar-powered water-level recorder. A sensor mounted above the water measures how far away the surface is.",
        operation: "The logger filters several readings and uses the sensor’s known height to calculate water level. It saves each reading before upload and keeps the original timestamp if it has to send the reading later.",
        architecture: {
          inputs: [["Ultrasonic sensor", "Distance from sensor to water surface"], ["Environmental and power sensors", "Temperature, humidity, and solar and battery readings"]],
          inputLink: "Serial distance and I²C measurements",
          system: "ESP32-S3 tide logger",
          components: [["Measurement firmware", "Filters distance, calculates water level, and schedules sleep"], ["LittleFS queue", "Keeps timestamped observations until delivery is acknowledged"]],
          outputLink: "Wi-Fi uploads and delivery acknowledgements",
          outputs: [["Blynk dashboard", "Water level, diagnostics, and maintenance controls"], ["MQTT destination", "Optional second delivery path"]],
        },
      },
    ],
  },
];

const craneCategory = fieldSystemCategories[1];
const craneComponents = workGroups[1].projects;
const craneSummary = "A system that estimates distances between cranes, shows the nearest crane in the cab, and lets staff monitor multiple cranes from a browser.";
const craneArchitecture: Architecture = {
  inputs: [["GNSS receivers", "Position and fix quality"], ["Correction source", "RTCM corrections over TCP or NTRIP"]],
  inputLink: "Receiver readings and correction streams",
  system: "Crane positioning and monitoring",
  components: [
    ["Crane Rover", "Each rover shares timestamped fixes with peers over UDP and estimates the distance to the nearest reporting crane locally."],
    ["Operator Dashboard", "The in-cab display reads the local rover status over HTTP and displays separation, threshold, and fault states."],
    ["RTK Dashboard", "The monitoring service ingests rover telemetry over MQTT and stores recent readings and hourly summaries."],
  ],
  outputLink: "Local display and browser monitoring",
  outputs: [["Crane operators", "Nearest reporting crane and status in the cab"], ["Monitoring staff", "Live map and historical readings in a browser"]],
};

function catalogueItems(category: typeof fieldSystemCategories[number], projects: Project[]) {
  const href = `${fieldSystemsRoute}/${category.id}`;
  if (category.id === craneCategory.id) {
    return [{ id: category.id, title: "Crane positioning", summary: craneSummary, href }];
  }
  return projects.map(({ preview, title, summary }) => ({ id: preview, title, summary, href: `${href}/${preview}` }));
}

function ArchitectureNodes({ nodes }: { nodes: readonly Component[] }) {
  return (
    <ul className="work-architecture-nodes">
      {nodes.map(([name, detail]) => (
        <li key={name}><strong>{name}</strong><span>{detail}</span></li>
      ))}
    </ul>
  );
}

function ProjectArchitecture({ architecture }: { architecture: Architecture }) {
  return (
    <figure className="work-architecture" aria-label="System architecture">
      <ArchitectureNodes nodes={architecture.inputs} />
      <div className="work-architecture-link">{architecture.inputLink}</div>
      <div className="work-architecture-system">
        <strong>{architecture.system}</strong>
        <ArchitectureNodes nodes={architecture.components} />
      </div>
      <div className="work-architecture-link">{architecture.outputLink}</div>
      <ArchitectureNodes nodes={architecture.outputs} />
    </figure>
  );
}

const projectDetails: Record<FieldSystemPreviewId, { setup: string; features: readonly Component[] }> = {
  fleetmon: {
    setup: "Trailer-mounted LILYGO ESP32 trackers with L76K GNSS receivers publish telemetry over MQTT. A Raspberry Pi hosts the ingestion service and API, SQLite stores history, and a React dashboard presents the fleet view.",
    features: [
      ["Trip history", "Review movement by trailer even when a tracking device has been reassigned."],
      ["Geofences and alerts", "Use location rules to monitor activity around defined areas."],
      ["Device maintenance", "Distinguish a device that has checked in from one that has recently provided a position."],
    ],
  },
  "crane-rover": {
    setup: "A Raspberry Pi Zero runs the Python rover service with a serial GNSS receiver and an optional Waveshare UPS HAT (C). The rover takes RTCM corrections from a network source and exchanges timestamped fixes directly with its peers.",
    features: [
      ["Local ranging", "Choose the nearest peer with a recent fix and account for position uncertainty in the displayed estimate."],
      ["Separate status and monitoring paths", "Serve the in-cab display over local HTTP and publish monitoring telemetry over MQTT."],
    ],
  },
  "operator-dashboard": {
    setup: "The in-cab unit uses a Waveshare ESP32-S3 board with a 3.5-inch touchscreen. Its firmware polls the local rover over Wi-Fi and stores the rover address and display threshold in flash.",
    features: [
      ["Operator display", "Show separation, rover and peer identifiers, and the fix quality of both units."],
      ["Fault states", "Distinguish a lost Wi-Fi connection, invalid data, and a missing peer. Partial screen updates reduce flicker."],
    ],
  },
  "rtk-dashboard": {
    setup: "A Python service receives MQTT telemetry and can also listen for UDP position broadcasts on the local network. SQLite stores recent readings and hourly summaries. The browser receives live updates through server-sent events and fetches history over HTTP.",
    features: [
      ["Live map", "View multiple crane positions and inspect the status of each rover."],
      ["Historical review", "Inspect individual recent readings and use hourly summaries for longer periods."],
    ],
  },
  rtkbox: {
    setup: "A Raspberry Pi controls a u-blox ZED-F9P GNSS receiver over serial. RTKLIB tools handle correction streams, while a local web panel and command-line interface select the operating mode.",
    features: [
      ["Base and rover modes", "Publish corrections from a fixed receiver or feed network corrections into a mobile receiver."],
      ["Configuration and recording", "Bridge the receiver to external configuration tools or save raw UBX observations for later analysis."],
    ],
  },
  "rtcm-forwarder": {
    setup: "A Raspberry Pi connects to the GNSS receiver over USB serial and can use a separate ESP32 serial connection for diagnostics. The Python service separates correction frames from receiver text before distributing them.",
    features: [
      ["Two delivery paths", "Serve local TCP clients and send corrections to an NTRIP caster."],
      ["Recovery and diagnostics", "Reconnect after receiver or network interruptions and inspect serial activity and logs from the browser console."],
    ],
  },
  "weather-station": {
    setup: "The firmware supports the Seeed Studio XIAO ESP32-S3 and LILYGO T-SIM7670G-S3. The station combines an anemometer, wind vane, rain gauge, and atmospheric sensors. A Python service receives MQTT observations and stores them in SQLite for the React dashboard.",
    features: [
      ["Current and historical weather", "Review wind, rainfall, temperature, humidity, and pressure, with gaps in coverage shown separately."],
      ["Offline delivery", "Queue readings in flash until the server acknowledges them. Duplicate deliveries do not add to rainfall totals."],
      ["Power monitoring", "The XIAO build can add an INA3221 to monitor battery power and solar input voltage."],
    ],
  },
  "tide-logger": {
    setup: "A solar-powered ESP32-S3 samples an ultrasonic sensor mounted above the water. It also tracks environmental and power readings and uses a LittleFS queue to hold records between uploads.",
    features: [
      ["Water-level calculation", "Filter repeated distance readings and subtract the measured distance from the known mounting height."],
      ["Low-power reporting", "Sleep between measurements and retain the original observation time through upload retries."],
      ["Monitoring", "Send water-level and diagnostic readings to Blynk, with MQTT available as a second destination."],
    ],
  },
};

function ProjectDetails({ id, setupLabel }: { id: FieldSystemPreviewId; setupLabel: string }) {
  const { setup, features } = projectDetails[id];
  return (
    <>
      <h3>{setupLabel}</h3>
      <p>{setup}</p>
      <h3>Features</h3>
      <dl className="simulation-adaptations">
        {features.map(([label, detail]) => (
          <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
        ))}
      </dl>
    </>
  );
}

const paperSections = [
  ["field-operation", "Hardware and operation"],
  ["field-architecture", "System architecture"],
  ["field-preview", "Interface preview"],
] as const;

function focusHeading(target: HTMLElement | null) {
  if (!target) return;
  const headerHeight = document.querySelector(".portfolio-header")?.getBoundingClientRect().height ?? 0;
  target.focus({ preventScroll: true });
  window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top - headerHeight - 16);
}

function FieldPaper({ project, category }: { project: Project; category: typeof fieldSystemCategories[number] }) {
  return (
    <article className="simulation-paper">
      <header className="simulation-paper-header">
        <div className="simulation-title">
          <FieldSystemIcon id={category.id} className="simulation-title-icon" />
          <h1 id="field-systems-heading" tabIndex={-1}>{project.title}</h1>
        </div>
        <p className="simulation-paper-context">{category.title}</p>
        <p>{project.summary}</p>
        {project.repository ? (
          <a href={`https://github.com/mustafa-turner/${project.repository}`}>Source on GitHub</a>
        ) : <p className="portfolio-work-private">Private repository</p>}
      </header>
      <nav className="simulation-paper-contents" aria-label="Writeup contents">
        <h2>Contents</h2>
        <ul>
          {paperSections.map(([id, label]) => (
            <li key={id}><button type="button" onClick={() => focusHeading(document.getElementById(id))}>{label}</button></li>
          ))}
        </ul>
      </nav>
      <section className="simulation-detail-section" aria-labelledby="field-operation">
        <h2 id="field-operation" tabIndex={-1}>Hardware and operation</h2>
        <p>{project.operation}</p>
        <ProjectDetails id={project.preview} setupLabel="System setup" />
      </section>
      <section className="simulation-detail-section" aria-labelledby="field-architecture">
        <h2 id="field-architecture" tabIndex={-1}>System architecture</h2>
        <ProjectArchitecture architecture={project.architecture} />
      </section>
      <section className="simulation-detail-section" aria-labelledby="field-preview">
        <h2 id="field-preview" tabIndex={-1}>Interface preview</h2>
        <FieldSystemPreview id={project.preview} />
      </section>
    </article>
  );
}

function CranePaper() {
  return (
    <article className="simulation-paper">
      <header className="simulation-paper-header">
        <div className="simulation-title">
          <FieldSystemIcon id={craneCategory.id} className="simulation-title-icon" />
          <h1 id="field-systems-heading" tabIndex={-1}>Crane positioning</h1>
        </div>
        <p>{craneSummary}</p>
      </header>
      <nav className="simulation-paper-contents" aria-label="Writeup contents">
        <h2>Contents</h2>
        <ul>
          <li><button type="button" onClick={() => focusHeading(document.getElementById("crane-architecture"))}>System architecture</button></li>
          {craneComponents.map(({ preview, title }) => (
            <li key={preview}><button type="button" onClick={() => focusHeading(document.getElementById(preview))}>{title}</button></li>
          ))}
        </ul>
      </nav>
      <section className="simulation-detail-section" aria-labelledby="crane-architecture">
        <h2 id="crane-architecture" tabIndex={-1}>System architecture</h2>
        <ProjectArchitecture architecture={craneArchitecture} />
      </section>
      {craneComponents.map(({ preview, title, summary, operation, architecture, repository }) => (
        <section className="simulation-detail-section" key={preview} aria-labelledby={preview}>
          <h2 id={preview} tabIndex={-1}>{title}</h2>
          <p>{summary}</p>
          <p>{operation}</p>
          <p><a href={`https://github.com/mustafa-turner/${repository}`}>{title} source on GitHub</a></p>
          <ProjectDetails id={preview} setupLabel={preview === "rtk-dashboard" ? "Service setup" : "Hardware and setup"} />
          <h3>Component architecture</h3>
          <ProjectArchitecture architecture={architecture} />
          <FieldSystemPreview id={preview} />
        </section>
      ))}
    </article>
  );
}

export default function FieldSystems({ sectionId, projectId }: { sectionId?: string; projectId?: string }) {
  const browse = useRef<HTMLDetailsElement>(null);
  const group = workGroups.find(({ category }) => category.id === sectionId);
  const project = group?.projects.find(({ preview }) => preview === projectId);
  const isCranePaper = sectionId === craneCategory.id && (!projectId || Boolean(project));
  const hasPaper = isCranePaper || Boolean(project);
  const missing = Boolean((sectionId && !group) || (projectId && !project));
  const title = isCranePaper ? "Crane positioning" : project?.title ?? (missing ? "Field system unavailable" : "Field systems");

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} · Mustafa Turner`;
    if (browse.current) browse.current.open = false;
    const categoryHeading = !hasPaper && !projectId && sectionId ? document.getElementById(sectionId) : null;
    if (categoryHeading) {
      focusHeading(categoryHeading);
    } else {
      document.getElementById("field-systems-heading")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    if (isCranePaper && projectId) focusHeading(document.getElementById(projectId));
    return () => { document.title = previousTitle; };
  }, [sectionId, projectId, title, hasPaper, isCranePaper]);

  return (
    <>
      <Navbar route={fieldSystemsRoute} sectionNavigation={hasPaper && (
        <div className="simulation-browse">
          <details className="portfolio-wrap simulation-browse-menu" ref={browse}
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
            <summary><span className="simulation-browse-context"><strong>{title}</strong></span><span>Browse projects</span></summary>
            <nav aria-label="Field systems projects" onClick={event => {
              if (event.target instanceof Element && event.target.closest("a") && browse.current) browse.current.open = false;
            }}>
              <ul>
                <li><a href={fieldSystemsRoute}>All field systems</a></li>
                {workGroups.flatMap(({ category, projects }) => catalogueItems(category, projects).map(item => (
                  <li key={item.id}>
                    <a href={item.href} aria-current={(item.id === project?.preview || (isCranePaper && item.id === craneCategory.id)) ? "page" : undefined}>
                      <FieldSystemIcon id={category.id} className="simulation-small-icon" />
                      {item.title}
                    </a>
                  </li>
                )))}
              </ul>
            </nav>
          </details>
        </div>
      )} />
      <main className="portfolio-wrap portfolio-work">
        {(hasPaper || missing) && <a className="simulation-back-link" href={fieldSystemsRoute}>All field systems</a>}
        {isCranePaper ? <CranePaper /> : project && group ? <FieldPaper key={project.preview} project={project} category={group.category} /> : (
          <>
            <header className="portfolio-work-intro">
              <h1 id="field-systems-heading" tabIndex={-1}>{title}</h1>
              <p>{missing ? "Choose a writeup from the field systems index." : "Hardware and software for tracking, positioning, and environmental monitoring."}</p>
            </header>
            {!missing && workGroups.map(({ category, projects }) => (
              <section className="simulation-detail-section" key={category.id} aria-labelledby={category.id}>
                <h2 id={category.id} tabIndex={-1}>{category.id === craneCategory.id ? "Positioning" : category.title}</h2>
                <ul className="simulation-catalogue">
                  {catalogueItems(category, projects).map(item => (
                    <li key={item.id}>
                      <a href={item.href} aria-labelledby={`field-card-${item.id}`}>
                        <div className="simulation-card-title">
                          <FieldSystemIcon id={category.id} className="simulation-card-icon" />
                          <h3 id={`field-card-${item.id}`}>{item.title}</h3>
                        </div>
                        <p>{item.summary}</p>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </main>
    </>
  );
}
