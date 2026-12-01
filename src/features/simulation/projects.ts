type ArchitectureNode = readonly [name: string, description: string];

type Architecture = {
  label: string;
  inputs: ArchitectureNode;
  components: readonly ArchitectureNode[];
  outputs: ArchitectureNode;
};

type SimulationProject = {
  title: string;
  description: string;
  diagrams: readonly Architecture[];
};

export const simulationProjects: readonly SimulationProject[] = [
  {
    title: "Container depot layout study",
    description: "I built a baseline model of trailer visits and used it to test a revised layout. The relayout changes how trailers are routed and staged while keeping the same depot services. Both models track time spent at each step and total time in the depot.",
    diagrams: [
      {
        label: "Baseline model",
        inputs: ["Arrival and service data", "Spreadsheets supply trailer arrival schedules and service-time distributions."],
        components: [
          ["Gate and traffic control", "Admit trailers and route them to the appropriate service area."],
          ["Inspection and cleaning", "Queue trailers for inspection and route containers to cleaning as needed."],
          ["Yard handling and departure", "Assign lifting equipment and process trailers through the exit gate."],
        ],
        outputs: ["Baseline scorecard", "Records process timestamps and trailer dwell time."],
      },
      {
        label: "Relayout model",
        inputs: ["Arrival and service data", "Spreadsheets supply trailer arrivals and operation times for the revised layout."],
        components: [
          ["Revised road network", "Route trailers along the revised lanes and stage them before service."],
          ["Depot services", "Retain gate-in, inspection, cleaning, and lifting in the revised layout."],
          ["Yard handling and departure", "Assign lifting equipment and route trailers to the exit."],
        ],
        outputs: ["Relayout scorecard", "Records the same timing measures used in the baseline model."],
      },
    ],
  },
  {
    title: "Depot queues and service capacity",
    description: "This model simulates trailer queues and container handling at a depot. It tracks how access limits and equipment availability affect the time trailers spend on site.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Arrival and process-time data", "Spreadsheets supply trailer arrivals and service-time distributions."],
      components: [
        ["Road queue and gate-in", "Hold arriving trailers on the road network and admit them through the entry gate."],
        ["Inspection and cleaning areas", "Control vehicle access and route containers to cleaning as needed."],
        ["Container yard and gate-out", "Assign handling equipment and process departing trailers."],
      ],
      outputs: ["Throughput and service charts", "Report trailer dwell time and the utilization of service and handling resources."],
    }],
  },
  {
    title: "Depot traffic and exit routing",
    description: "This model simulates truck movements between depot services. It represents separate service queues and uses routing rules to move trucks from those queues and the yard toward the exit.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Arrival and process-time data", "Spreadsheets supply trailer arrivals and service-time distributions."],
      components: [
        ["Gate and road network", "Admit trailers and route them to the appropriate service queue."],
        ["Service queues and yard handling", "Process inspections and cleaning and assign equipment for yard moves."],
        ["Exit routing", "Select routes from service and handling areas to gate-out."],
      ],
      outputs: ["Throughput and queue readouts", "Track trailer dwell time, vehicle counts, and service utilization."],
    }],
  },
  {
    title: "Warehouse flow and resource planning",
    description: "This model follows freight from truck arrival through storage, order picking, and outbound loading. Labor shifts, equipment availability, and storage capacity govern when work can start.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Warehouse planning data", "Imports truck arrivals, orders, initial stock, storage layouts, and staffing and process times."],
      components: [
        ["Inbound docks", "Assign a dock, unload freight, and prepare it for storage."],
        ["Storage and picking", "Assign storage locations and retrieve full or partial quantities for orders."],
        ["Outbound staging and loading", "Check and stage orders, move cargo to shared docks, and load departing vehicles."],
      ],
      outputs: ["Operations dashboard", "Displays inbound and outbound activity, truck turnaround, and dock and equipment utilization."],
    }],
  },
  {
    title: "Container terminal operations",
    description: "This model simulates vessel loading and discharge alongside truck pickups and deliveries. It follows containers between the quay, yard, and gates while vessels and vehicles compete for handling resources.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Vessel and truck data", "The spreadsheet interface supplies inputs for vessel, container, and truck activity."],
      components: [
        ["Berths and quay cranes", "Allocate quay space and lift containers between vessels and the quay."],
        ["Internal transport and yard storage", "Shuttle containers between quay and yard and assign storage locations."],
        ["Truck gates and yard equipment", "Process gate arrivals and assign equipment for pickups and deliveries."],
      ],
      outputs: ["Vessel and daily activity tables", "Record vessel activity and track ship and yard throughput."],
    }],
  },
  {
    title: "Reusable tank logistics",
    description: "This model follows reusable tanks through a road and sea supply chain. It represents filling at production sites, transfers through ports, delivery to customers, and the return of empty tanks.",
    diagrams: [{
      label: "Model architecture",
      inputs: ["Workbook and scenario parameters", "Configure production sites, vehicle fleets, vessel capacity, and time ranges for clearance and transit."],
      components: [
        ["Production, filling, and road haulage", "Store product, fill empty tanks, and dispatch loaded tanks to the departure port."],
        ["Port handling and sea transport", "Queue tanks for loading, model clearance, and carry tanks between ports."],
        ["Customer unloading and return", "Deliver loaded tanks by road and send empty tanks back through the port network."],
      ],
      outputs: ["Simulation map and fleet state", "Shows movement and fleet status through the loaded and return legs."],
    }],
  },
];
