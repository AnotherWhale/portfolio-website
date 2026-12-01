type ArchitectureNode = readonly [name: string, description: string];

export type Architecture = {
  label: string;
  inputs: ArchitectureNode;
  components: readonly ArchitectureNode[];
  outputs: ArchitectureNode;
};

export type SimulationStep = readonly [name: string, event: string, detail: string];

export type SimulationProject = {
  id: string;
  title: string;
  summary: string;
  description: string;
  flow: readonly [SimulationStep, ...SimulationStep[]];
  measurement: string;
  diagrams: readonly Architecture[];
};

export const simulationIntro = "Discrete-event models built in AnyLogic to study how arrivals, queues, and shared resources affect logistics operations.";

export const simulationProjects = [
  {
    id: "depot-layout",
    title: "Container depot layout study",
    summary: "Baseline traffic flow and a revised layout",
    description: "I built a baseline model of trailer visits and used it to test a revised layout. The relayout changes how trailers are routed and staged while keeping the same depot services. Both models track time spent at each step and total time in the depot.",
    flow: [
      ["Gate-in", "A trailer enters the depot", "Arrival schedules generate import and export visits. Gate processing starts the visit, and traffic rules direct the trailer to the appropriate service area."],
      ["Service areas", "The trailer is routed and staged", "The baseline uses the existing road network. The relayout adds a staging point before inspection and changes how export traffic approaches its next stop. Both versions retain inspection, cleaning, and lifting services."],
      ["Gate-out", "The trailer departs", "Yard equipment handles the container and the trailer exits through the gate. Logged timestamps separate time spent at individual stages from total time on site."],
    ],
    measurement: "The two scorecards record process timestamps and dwell time by depot area. That gives the comparison a common set of measures for examining how the revised routing affects a visit.",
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
    id: "depot-capacity",
    title: "Depot queues and service capacity",
    summary: "Access limits, service queues, and equipment utilization",
    description: "This model simulates trailer queues and container handling at a depot. It tracks how access limits and equipment availability affect the time trailers spend on site.",
    flow: [
      ["Arrival queue", "A trailer joins the road queue", "Import and export arrivals are generated from schedules. A trailer waits for entry and moves on after gate processing."],
      ["Inspection and cleaning", "A trailer requests space in a service area", "Access rules limit entry to the inspection and cleaning areas. Containers that need cleaning enter that service flow."],
      ["Yard and exit", "A handling resource becomes available", "Side loaders and forklifts carry out container moves. The trailer then reaches gate-out, where the model can record its completed visit."],
    ],
    measurement: "Throughput counts completed movement, dwell time describes the length of a trailer visit, and utilization charts show how much of the modeled time inspection, cleaning, and loading resources are occupied.",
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
    id: "depot-routing",
    title: "Depot traffic and exit routing",
    summary: "Separate service queues and routes to gate-out",
    description: "This model simulates truck movements between depot services. It represents separate service queues and uses routing rules to move trucks from those queues and the yard toward the exit.",
    flow: [
      ["Road network", "Gate-in admits a trailer", "The trailer joins the internal road network and moves toward the queue associated with its next task."],
      ["Service queues", "The trailer waits for its next service", "Inspection and cleaning have separate queues. The yard assigns handling equipment when a container needs to be lifted."],
      ["Exit routing", "A traffic manager chooses the next route", "The model uses dedicated routing logic for departures from inspection, cleaning, and lifting areas before the trailer reaches gate-out."],
    ],
    measurement: "The model tracks throughput, trailer counts, import and export dwell time, and utilization of inspection and cleaning resources.",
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
    id: "warehouse-flow",
    title: "Warehouse flow and resource planning",
    summary: "Inbound freight, storage, picking, and outbound loading",
    description: "This model follows freight from truck arrival through storage, order picking, and outbound loading. Labor shifts, equipment availability, and storage capacity govern when work can start.",
    flow: [
      ["Receiving", "An arriving truck takes an unloading dock", "Loose boxes and palletized freight follow different unloading and preparation paths. Work depends on the availability of the dock, workers, and handling equipment."],
      ["Storage and picking", "Freight is put away or retrieved for an order", "The model checks capacity and assigns locations in rack or bulk storage. Outbound demand can retrieve a full pallet or pick a partial quantity."],
      ["Outbound", "An order is checked and moved to a dock", "Picked freight is staged and checked before it is transferred to the loading area. Vehicles depart after loading."],
    ],
    measurement: "The operations dashboard shows inbound and outbound activity, total truck turnaround, and the utilization of docks and equipment.",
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
    id: "terminal-operations",
    title: "Container terminal operations",
    summary: "Vessels, yard transfers, and external trucks",
    description: "This model simulates vessel loading and discharge alongside truck pickups and deliveries. It follows containers between the quay, yard, and gates while vessels and vehicles compete for handling resources.",
    flow: [
      ["Quay", "A vessel is assigned quay space", "Quay cranes move containers during discharge and loading. Their work is coordinated with internal trailer availability."],
      ["Yard", "An internal trailer transfers a container", "Internal trailers shuttle between the quay and yard blocks. Containers can be placed in the yard after discharge or carried back to the quay for loading."],
      ["Truck gate", "An external truck arrives for pickup or delivery", "Gate processing admits the truck. Yard handling equipment moves containers between the truck and storage for pickup or delivery."],
    ],
    measurement: "Daily and vessel-level activity tables record work in the model. Ship and yard throughput measure activity on the two sides of the internal transfer.",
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
    id: "tank-logistics",
    title: "Reusable tank logistics",
    summary: "Road delivery, sea transport, and empty returns",
    description: "This model follows reusable tanks through a road and sea supply chain. It represents filling at production sites, transfers through ports, delivery to customers, and the return of empty tanks.",
    flow: [
      ["Production", "An empty tank is filled", "Product accumulates in storage at a production site. A tank is filled and a truck takes it to the departure port."],
      ["Sea transfer", "Loaded tanks are moved between ports", "Tanks queue for vessel loading. Vessel capacity, clearance delays, and sailing time govern when the load reaches the receiving port."],
      ["Delivery and return", "The customer unloads the tank", "A truck delivers the loaded tank to an unloading bay. The empty tank returns through the port network and can be dispatched for another fill."],
    ],
    measurement: "The simulation map shows where tanks and vessels are in the cycle. Status changes distinguish filling, port handling, sailing, customer delivery, and the return of empties.",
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
] as const satisfies readonly SimulationProject[];

export type SimulationProjectId = typeof simulationProjects[number]["id"];
