import { lazy, Suspense, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Portfolio from "./Portfolio";
import { fieldSystemsRoute, legacyWorkRoute, routingLabRoute, simulationRoute, visualizerRoute } from "./projectRoutes";
import "./portfolio.css";

const projectPages = new Map([
  [visualizerRoute, lazy(() => import("./features/pso-sa/Visualizer"))],
  [routingLabRoute, lazy(() => import("./features/mpvrpcd/RoutingLab"))],
]);

const FieldSystems = lazy(() => import("./components/FieldSystems"));
const SimulationPages = lazy(() => import("./features/simulation/SimulationPages"));

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  const currentRoute = route === legacyWorkRoute ? fieldSystemsRoute : route;
  const isFieldSystems = currentRoute === fieldSystemsRoute || currentRoute.startsWith(`${fieldSystemsRoute}/`);
  const [fieldSection, fieldProject, extraSegment] = currentRoute.slice(fieldSystemsRoute.length + 1).split("/");
  const isSimulation = route === simulationRoute || route.startsWith(`${simulationRoute}/`);
  const simulationProjectId = isSimulation ? route.slice(simulationRoute.length + 1) : undefined;
  const hasSectionNavbar = isFieldSystems || isSimulation;
  const ProjectPage = projectPages.get(currentRoute);

  useEffect(() => {
    const update = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  useEffect(() => {
    if (hasSectionNavbar) return;
    if (ProjectPage || route === "#/") {
      window.scrollTo(0, 0);
    } else if (route.startsWith("#")) {
      document.getElementById(route.slice(1))?.scrollIntoView();
    }
  }, [ProjectPage, route, hasSectionNavbar]);

  return (
    <div className="portfolio" id="home">
      {!hasSectionNavbar && <Navbar route={currentRoute} />}
      {hasSectionNavbar || ProjectPage ? (
        <Suspense fallback={<>
          {hasSectionNavbar && <Navbar route={isSimulation ? simulationRoute : currentRoute} />}
          <main className="portfolio-wrap portfolio-loading">Loading…</main>
        </>}>
          {isFieldSystems && <FieldSystems sectionId={fieldSection} projectId={extraSegment === undefined ? fieldProject : currentRoute} />}
          {isSimulation && <SimulationPages projectId={simulationProjectId} />}
          {ProjectPage && <ProjectPage />}
        </Suspense>
      ) : <Portfolio />}
    </div>
  );
}
