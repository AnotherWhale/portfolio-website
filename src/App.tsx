import { lazy, Suspense, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Portfolio from "./Portfolio";
import { fieldSystemCategories, fieldSystemsRoute, legacyWorkRoute, routingLabRoute, simulationRoute, visualizerRoute } from "./projectRoutes";
import "./portfolio.css";

const projectPages = new Map([
  [visualizerRoute, lazy(() => import("./features/pso-sa/Visualizer"))],
  [routingLabRoute, lazy(() => import("./features/mpvrpcd/RoutingLab"))],
]);

const FieldSystems = lazy(() => import("./components/FieldSystems"));
const SimulationPages = lazy(() => import("./features/simulation/SimulationPages"));

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  const fieldSection = fieldSystemCategories.find(({ id }) => route === `${fieldSystemsRoute}/${id}`)?.id;
  const currentRoute = route === legacyWorkRoute || fieldSection ? fieldSystemsRoute : route;
  const isFieldSystems = currentRoute === fieldSystemsRoute;
  const isSimulation = route === simulationRoute || route.startsWith(`${simulationRoute}/`);
  const simulationProjectId = isSimulation ? route.slice(simulationRoute.length + 1) : undefined;
  const ProjectPage = projectPages.get(currentRoute);

  useEffect(() => {
    const update = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  useEffect(() => {
    if (isFieldSystems || isSimulation) return;
    if (ProjectPage || route === "#/") {
      window.scrollTo(0, 0);
    } else if (route.startsWith("#")) {
      document.getElementById(route.slice(1))?.scrollIntoView();
    }
  }, [ProjectPage, route, isFieldSystems, isSimulation]);

  return (
    <div className="portfolio" id="home">
      {!isSimulation && <Navbar route={currentRoute} />}
      {isFieldSystems || isSimulation || ProjectPage ? (
        <Suspense fallback={<>
          {isSimulation && <Navbar route={simulationRoute} />}
          <main className="portfolio-wrap portfolio-loading">Loading…</main>
        </>}>
          {isFieldSystems && <FieldSystems sectionId={fieldSection} />}
          {isSimulation && <SimulationPages projectId={simulationProjectId} />}
          {ProjectPage && <ProjectPage />}
        </Suspense>
      ) : <Portfolio />}
    </div>
  );
}
