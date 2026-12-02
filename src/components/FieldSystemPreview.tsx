import type { ReactNode } from "react";
import "./fieldSystemPreview.css";

type Reading = readonly [label: string, value: string];

function Readings({ items }: { items: readonly Reading[] }) {
  return (
    <dl className="field-preview-readings">
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="field-preview-panel">
      <p className="field-preview-label">{title}</p>
      {children}
    </div>
  );
}

function SchematicMap({ kind }: { kind: "fleet" | "cranes" }) {
  const fleet = kind === "fleet";
  return (
    <div
      className={`field-preview-map field-preview-map-${kind}`}
      role="img"
      aria-label={fleet ? "Schematic map showing three sample tracker positions" : "Schematic map showing the two sample cranes and the line between them"}
    >
      <div className="field-preview-map-line" />
      <div className="field-preview-map-markers" aria-hidden="true">
        <span style={{ left: "23%", top: "62%" }}>{fleet ? "T01" : "R01"}</span>
        <span style={{ left: "73%", top: "32%" }}>{fleet ? "T02" : "R02"}</span>
        {fleet && <span style={{ left: "67%", top: "73%" }}>T03</span>}
      </div>
    </div>
  );
}

function SampleTrend() {
  const values = [42, 40, 47, 55, 63, 76, 88, 93, 86, 77, 65, 55];
  return (
    <div className="field-preview-trend" role="img"
      aria-label="Illustrative temperature rises through the day and then falls">
      <div className="field-preview-bars" aria-hidden="true">
        {values.map((value, index) => <span key={index} style={{ height: `${value}%` }} />)}
      </div>
      <div className="field-preview-axis" aria-hidden="true"><span>Earlier</span><span>Latest</span></div>
    </div>
  );
}

const tideSamples = [49, 22, 43, 76, 57, 25, 40, 73, 58, 34, 44, 62, 53, 39, 45, 65, 55];
const tidePoints = tideSamples.map((value, index) => ({
  x: 100 * index / (tideSamples.length - 1),
  y: 100 - value,
}));
const tideLine = [
  ...tidePoints.map(({ x, y }) => `${x}% ${y - 1.5}%`),
  ...[...tidePoints].reverse().map(({ x, y }) => `${x}% ${y + 1.5}%`),
].join(", ");

function TideLoggerPreview() {
  return (
    <div className="field-preview-split">
      <Panel title="Water height above datum">
        <p className="field-preview-distance-value">1.24 m</p>
        <Readings items={[["Sensor to water", "3.36 m"]]} />
      </Panel>
      <Panel title="Water-height history">
        <div className="field-preview-line-chart" role="img" aria-label="Sample water height rises and falls in tidal cycles">
          <div aria-hidden="true" style={{ clipPath: `polygon(${tideLine})` }} />
        </div>
        <div className="field-preview-axis" aria-hidden="true"><span>Earlier</span><span>Latest</span></div>
      </Panel>
    </div>
  );
}

function ConsoleLines({ lines }: { lines: readonly string[] }) {
  return <ul className="field-preview-console">{lines.map(line => <li key={line}>{line}</li>)}</ul>;
}

function DistanceDisplay({ label, value, status }: { label: string; value: string; status: string }) {
  return (
    <div className="field-preview-distance">
      <p className="field-preview-label">{label}</p>
      <p className="field-preview-distance-value">{value}</p>
      <p className="field-preview-status">{status}</p>
    </div>
  );
}

const previews = {
  fleetmon: {
    title: "Fleet overview",
    render: () => (
      <>
        <div className="field-preview-split">
          <Panel title="Fleet map"><SchematicMap kind="fleet" /></Panel>
          <Panel title="Today’s activity">
            <Readings items={[["Trailer T01", "Moving"], ["Trailer T02", "Stationary"], ["Trailer T03", "Last known position"]]} />
          </Panel>
        </div>
      </>
    ),
  },
  "crane-rover": {
    title: "Crane Rover safety viewer",
    render: () => (
      <>
        <DistanceDisplay label="Conservative separation" value="38.4 m" status="Above limit" />
        <Readings items={[["Nearest peer", "R02"], ["Distance limit", "30 m"]]} />
      </>
    ),
  },
  "operator-dashboard": {
    title: "In-cab operator display",
    render: () => (
      <div className="field-preview-cab">
        <DistanceDisplay label="Crane separation" value="38.4 m" status="Above limit" />
        <Readings items={[["Local crane", "R01 · RTK fixed"], ["Nearest crane", "R02 · RTK fixed"]]} />
      </div>
    ),
  },
  "rtk-dashboard": {
    title: "Rover monitoring",
    render: () => (
      <>
        <div className="field-preview-split">
          <Panel title="Rover positions"><SchematicMap kind="cranes" /></Panel>
          <Panel title="Separation · R01 / R02">
            <Readings items={[["Conservative distance", "38.4 m"], ["Both rovers", "RTK fixed"]]} />
          </Panel>
        </div>
      </>
    ),
  },
  rtkbox: {
    title: "RTKBox control portal",
    render: () => (
      <>
        <Readings items={[["Selected mode", "Base local"], ["Service state", "Running"], ["Receiver", "ZED-F9P"]]} />
        <Panel title="Logs"><ConsoleLines lines={["Local correction stream started"]} /></Panel>
      </>
    ),
  },
  "rtcm-forwarder": {
    title: "RTCM Forwarder console",
    render: () => (
      <div className="field-preview-columns">
        <Panel title="GNSS receiver"><ConsoleLines lines={["Valid RTCM frames received"]} /></Panel>
        <Panel title="ESP32 config"><ConsoleLines lines={["Awaiting input"]} /></Panel>
        <Panel title="System journal"><ConsoleLines lines={["TCP relay listening"]} /></Panel>
      </div>
    ),
  },
  "weather-station": {
    title: "Weather Station dashboard",
    render: () => (
      <div className="field-preview-split">
        <Panel title="Latest conditions">
          <Readings items={[["Temperature", "28.4 °C"], ["Wind", "3.2 m/s NE"], ["Rainfall today", "1.8 mm"]]} />
        </Panel>
        <Panel title="Weather history · Temperature"><SampleTrend /></Panel>
      </div>
    ),
  },
  "tide-logger": {
    title: "Tide Logger telemetry",
    render: TideLoggerPreview,
  },
} satisfies Record<string, { title: string; render: () => ReactNode }>;

export type FieldSystemPreviewId = keyof typeof previews;

export default function FieldSystemPreview({ id }: { id: FieldSystemPreviewId }) {
  const preview = previews[id];
  return (
    <figure className={`field-preview field-preview-${id}`}>
      <figcaption>
        <strong>{preview.title}</strong>
        <span>Interface wireframe · Sample data</span>
      </figcaption>
      <div className="field-preview-body">{preview.render()}</div>
    </figure>
  );
}
