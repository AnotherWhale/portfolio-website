type ArchitectureNode = readonly [name: string, description: string];

export type Architecture = {
  label: string;
  inputs: ArchitectureNode;
  components: readonly ArchitectureNode[];
  outputs: ArchitectureNode;
};

export type SimulationFlow = {
  title: string;
  steps: readonly ArchitectureNode[];
};

export type SimulationProject = {
  id: SimulationProjectId;
  title: string;
  summary: string;
  context: string;
  description: string;
  problem: string;
  approach: string;
  flows: readonly SimulationFlow[];
  measurement: string;
  diagrams: readonly Architecture[];
  adaptations?: readonly ArchitectureNode[];
};

export const simulationIntro = "Discrete-event models built in AnyLogic to study how arrivals, queues, and shared resources affect logistics operations.";

export const legacyDepotProjectIds: ReadonlySet<string> = new Set(["depot-layout", "depot-capacity", "depot-routing"]);

export const simulationProjects: readonly SimulationProject[] = [
  {
    id: "container-depots",
    title: "A reusable model for container depots",
    summary: "One AnyLogic model structure adapted to three depots, including a relayout study.",
    context: "A container depot is a yard where shipping containers are stored and serviced between trips. Trucks bring containers in or pick them up, and depot staff may inspect, clean, or repair them before they are used again.",
    description: "I developed a reusable AnyLogic model structure and adapted it to three separate container depots. The same structure made new depot models easier to build. At one depot, I also used the baseline model to test a revised yard layout.",
    problem: "All three depots handled similar trailer visits, including arrival, inspection, container handling, and departure. The road networks, queues, and equipment differed by site. Building each model independently would have meant rebuilding much of the same operating logic.",
    approach: "I made the trailer visit the common part of the model. To adapt it to a depot, I used that site’s arrival and service-time data, updated the road network and service locations, and adjusted the resource and routing rules. That let me start each model from an existing structure and focus on the differences at the new site.",
    adaptations: [
      ["Relayout test", "At one depot, I modeled the existing layout first and then added a revised export route and a staging point before inspection. Both versions represent the same depot services."],
      ["Service-area access", "Another depot needed limits on how many vehicles could enter inspection and cleaning areas, alongside its own road queue and equipment assignments."],
      ["Exit routing", "The third depot had distinct inspection and cleaning queues and separate routing rules for vehicles leaving inspection, cleaning, and the container yard."],
    ],
    flows: [
      { title: "Container return", steps: [
        ["Gate-in", "A trailer arrives carrying a container."],
        ["Inspection and cleaning", "The container is inspected and sent for cleaning if required."],
        ["Yard lift", "Available equipment lifts the container off the trailer for storage."],
        ["Gate-out", "The empty trailer leaves and its visit time is recorded."],
      ] },
      { title: "Container pickup", steps: [
        ["Gate-in", "An empty trailer arrives to collect a container."],
        ["Yard routing", "The trailer follows the local route to the assigned yard area."],
        ["Yard lift", "The trailer waits for equipment to lift the container onto it."],
        ["Gate-out", "The trailer departs with the container."],
      ] },
    ],
    measurement: "The reusable structure made it simpler to build models for additional depots. The relayout study used process timestamps and trailer dwell time to compare the existing and revised layouts. The other site models also tracked throughput and equipment or service utilization where configured.",
    diagrams: [
      {
        label: "Reusable model structure across three depots",
        inputs: ["Depot-specific inputs", "Arrival schedules and process times from spreadsheets, plus the site road layout, equipment, and routing rules."],
        components: [
          ["Gate and internal traffic", "Arrival schedules generate trailer visits. Gate-in passes each trailer to the local return or pickup route."],
          ["Service queues and yard handling", "Returns can pass through inspection and cleaning. Both paths use yard lifting equipment to set down or collect a container."],
          ["Gate-out and event logging", "Both paths converge at gate-out. Service and exit timestamps feed the site’s dwell-time and activity measures."],
        ],
        outputs: ["Site-level observations", "Trailer dwell time and, where configured, throughput and resource utilization."],
      },
      {
        label: "Baseline and relayout at one depot",
        inputs: ["Two layout variants", "The existing road network and a proposed layout with revised routing and staging."],
        components: [
          ["Baseline routing", "Move trailers through the existing road network and service areas."],
          ["Revised routing", "Change the export approach and add a staging point before inspection."],
          ["Common depot services", "Represent gate-in, inspection, cleaning, lifting, and departure in both variants."],
        ],
        outputs: ["Comparable scorecards", "Record process timestamps and trailer dwell time in both variants."],
      },
    ],
  },
  {
    id: "warehouse-flow",
    title: "Warehouse flow and resource planning",
    summary: "Inbound freight, storage, picking, and outbound loading",
    context: "A warehouse receives and stores goods until they are needed for an order. Incoming trucks unload at docks. Staff put goods into storage, pick the quantities ordered, and gather them near a loading dock for dispatch.",
    description: "This model follows freight from truck arrival through storage, order picking, and outbound loading. Labor shifts, equipment availability, and storage capacity govern when work can start.",
    problem: "Inbound and outbound work draw on the same docks, staff, and handling equipment. The model was built to see how a delay or resource shortage in one process affects the rest of the warehouse.",
    approach: "I used arrival schedules, order lines, initial stock, and storage layouts to initialize the model. It assigns docks and equipment as vehicles arrive, distinguishes loose boxes from palletized freight, and tracks orders through storage, picking, staging, and loading.",
    flows: [
      { title: "Inbound freight", steps: [
        ["Arrival and dock assignment", "The truck waits until an unloading dock is available."],
        ["Unload and prepare", "Loose boxes and palletized freight follow separate handling paths."],
        ["Put away", "Freight goes to an available rack or bulk location and becomes available for orders."],
      ] },
      { title: "Outbound orders", steps: [
        ["Release order", "Order lines identify what needs to come out of storage."],
        ["Retrieve or pick", "Workers and equipment retrieve full pallets or pick partial quantities."],
        ["Stage and check", "Picked goods are gathered and checked before transfer to the dock."],
        ["Load and dispatch", "Freight is loaded and the outbound truck departs."],
      ] },
    ],
    measurement: "The operations dashboard shows inbound and outbound activity, total truck turnaround, and the utilization of docks and equipment.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Warehouse planning data", "Imports truck arrivals, orders, initial stock, storage layouts, and staffing and process times."],
      components: [
        ["Inbound docks", "Truck arrivals join the dock queue. Unloaded freight is prepared and handed off to putaway."],
        ["Storage and picking", "Putaway adds stock to rack or bulk locations. Outbound order lines draw full pallets or partial quantities from that stock."],
        ["Outbound staging and loading", "Picked goods move through staging and checks to shared docks. Labor and equipment availability govern the handoffs."],
      ],
      outputs: ["Operations dashboard", "Displays inbound and outbound activity, truck turnaround, and dock and equipment utilization."],
    }],
  },
  {
    id: "terminal-operations",
    title: "Container terminal operations",
    summary: "Vessels, yard transfers, and external trucks",
    context: "A container terminal is the part of a port that transfers shipping containers between vessels and land transport. Cranes at the quay, where vessels berth, lift containers on and off the ship. The yard holds containers until they can be loaded onto a vessel or collected by a truck.",
    description: "This model simulates vessel loading and discharge alongside truck pickups and deliveries. It follows containers between the quay, yard, and gates while vessels and vehicles compete for handling resources.",
    problem: "A vessel discharge depends on a chain of shared resources. Quay cranes need internal trailers to carry containers to the yard, and external truck pickups and deliveries also require yard space and equipment.",
    approach: "I modeled vessel calls and external truck activity as distinct flows connected through the yard. Vessel operations seize quay space and use cranes and internal trailers. External trucks enter through the gates and use yard equipment for pickups or deliveries.",
    flows: [
      { title: "Import from vessel", steps: [
        ["Berth and discharge", "A quay crane lifts the container off the vessel."],
        ["Transfer to yard", "An internal trailer carries it from the quay to a yard block."],
        ["Store in yard", "Yard equipment sets the container down until pickup."],
        ["Truck pickup", "An external truck passes gate-in, collects the container, and exits through gate-out."],
      ] },
      { title: "Export by vessel", steps: [
        ["Truck delivery", "An external truck passes gate-in and drops the container in the yard."],
        ["Stage in yard", "The container waits in storage until it is needed for vessel loading."],
        ["Transfer to quay", "An internal trailer carries the container back to the quay."],
        ["Load vessel", "A quay crane lifts the container onto the vessel."],
      ] },
    ],
    measurement: "Daily and vessel-level activity tables record work in the model. Ship and yard throughput measure activity on the two sides of the internal transfer.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Vessel and truck data", "The spreadsheet interface supplies inputs for vessel, container, and truck activity."],
      components: [
        ["Berths and quay cranes", "Vessel calls claim a berth. Cranes hand discharged containers to internal trailers and receive export containers for loading."],
        ["Internal transport and yard storage", "Internal trailers connect the quay and yard in both directions. Yard storage is the handoff between vessel and truck activity."],
        ["Truck gates and yard equipment", "Gate arrivals enter the pickup or delivery flow. Yard equipment transfers containers between storage and external trucks."],
      ],
      outputs: ["Vessel and daily activity tables", "Record vessel activity and track ship and yard throughput."],
    }],
  },
  {
    id: "tank-logistics",
    title: "Reusable tank logistics",
    summary: "Road delivery, sea transport, and empty returns",
    context: "A tank container is a reusable vessel mounted in a standard shipping frame. The same tank can be lifted from a truck onto a ship and back onto a truck. After delivery and unloading, it returns to the supply network to be filled again.",
    description: "This model follows reusable tanks through a road and sea supply chain. It represents filling at production sites, transfers through ports, delivery to customers, and the return of empty tanks.",
    problem: "Each delivery takes a reusable tank out of circulation until it has been unloaded and returned. Vessel capacity, port delays, and road journeys affect when those tanks become available for another shipment.",
    approach: "I modeled a closed tank cycle. A tank is filled at a production site, trucked to a port, shipped, and delivered to a customer. After unloading, it travels back through the same port network to be reused.",
    flows: [
      { title: "Loaded delivery", steps: [
        ["Fill at production site", "Stored product is loaded into an available empty tank."],
        ["Truck to departure port", "The loaded tank joins the queue for vessel loading."],
        ["Sail to receiving port", "Vessel capacity, clearance, and sailing time govern the sea transfer."],
        ["Deliver and unload", "A truck takes the tank from the receiving port to a customer unloading bay."],
      ] },
      { title: "Empty return", steps: [
        ["Collect empty tank", "A truck moves the unloaded tank back to the receiving port."],
        ["Return by vessel", "The empty tank queues for loading and sails back to the departure port."],
        ["Truck back for refill", "The tank returns to a production site and becomes available for another fill."],
      ] },
    ],
    measurement: "The simulation map shows where tanks and vessels are in the cycle. Status changes distinguish filling, port handling, sailing, customer delivery, and the return of empties.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Workbook and scenario parameters", "Configure production sites, vehicle fleets, vessel capacity, and time ranges for clearance and transit."],
      components: [
        ["Production, filling, and road haulage", "Production supplies storage. Filling takes an empty tank from the fleet, and a truck hands the loaded tank off to the port."],
        ["Port handling and sea transport", "Port queues feed vessel loading. Loaded tanks move toward the customer and empties move back on the return route."],
        ["Customer unloading and fleet return", "The receiving port hands the loaded tank to a delivery truck. After unloading, the tank returns through the ports to rejoin the filling cycle."],
      ],
      outputs: ["Simulation map and fleet state", "Shows movement and fleet status through the loaded and return legs."],
    }],
  },
];

export type SimulationProjectId = "container-depots" | "warehouse-flow" | "terminal-operations" | "tank-logistics";
