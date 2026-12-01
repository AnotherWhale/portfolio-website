import type { SimulationProjectId } from "./projects";

const paths: Record<SimulationProjectId, string> = {
  "depot-layout": "M3.5 4.5h17v15h-17z M9 5v7H4 M9 12h5v7 M14 8h6 M14 12h6",
  "depot-capacity": "M3 19.5h18 M5 16v-4h3v4z M10.5 16V9h3v7z M16 16V5h3v11z",
  "depot-routing": "M4 18h4a4 4 0 0 0 4-4V9a4 4 0 0 1 4-4h4 M17 2l3 3-3 3 M12 13a4 4 0 0 0 4 4h4 M17 14l3 3-3 3",
  "warehouse-flow": "M3 20V9l9-5 9 5v11z M7 20v-8h10v8 M7 16h10 M12 12v8",
  "terminal-operations": "M3 14h18l-3 5H6z M6 14V9h6v5 M12 14V9h6v5 M8 9V5h8v4 M3 21h18",
  "tank-logistics": "M3.5 5h17v13h-17z M6 8h12 M18 8a3 3 0 0 1 0 7H6a3 3 0 0 1 0-7 M7 18v2 M17 18v2",
};

export default function SimulationIcon({ id, className }: { id: SimulationProjectId; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[id]} />
    </svg>
  );
}
