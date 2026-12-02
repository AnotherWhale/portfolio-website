import type { fieldSystemCategories } from "../projectRoutes";

type CategoryId = typeof fieldSystemCategories[number]["id"];

const paths: Record<CategoryId, string> = {
  "fleet-tracking": "M3 8h17v13H3z M20 12h5l4 4v5h-9 M9 25a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M24 25a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  "crane-positioning": "M4 28h12 M8 28V5l20 6H4l4-6 M12 11v17 M8 16l4 4-4 4 M25 11v9a2 2 0 0 1-4 0",
  "gnss-corrections": "M12 12l8 8 M9 15l6-6 8 8-6 6z M7 17l-4 4 4 4 4-4 M21 11l4-4 4 4-4 4 M20 4a8 8 0 0 1 8 8 M14 24a6 6 0 0 1-6 6",
  "environmental-monitoring": "M9 19H7a4 4 0 0 1 0-8 6 6 0 0 1 11-2 5 5 0 1 1 3 10h-2 M4 25q3-3 6 0t6 0 6 0 6 0 M4 29q3-3 6 0t6 0 6 0 6 0",
};

export default function FieldSystemIcon({ id, className }: { id: CategoryId; className: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[id]} />
    </svg>
  );
}
