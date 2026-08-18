import type {
  CEOPriority,
  Client,
  Decision,
  Expense,
  Objective,
  Opportunity,
  Product,
  Project,
  RDProgram,
  RevenueRecord,
  Risk,
} from "../../types/business";

export const reportingPeriod = {
  label: "August 2026",
  mode: "MTD",
  futureRevenueTarget: 1_200_000,
};

export const companySnapshot = {
  cashBalance: 2_450_000,
};

export const clients: Client[] = [
  {
    id: "client-public-safety-lgu",
    name: "Provincial Public Safety Office",
    industry: "Public safety",
    relationshipStage: "prospect",
  },
  {
    id: "client-logistics-sme",
    name: "Northline Logistics",
    industry: "Logistics",
    relationshipStage: "active",
  },
  {
    id: "client-agri-coop",
    name: "Laguna Agri Cooperative",
    industry: "Agriculture",
    relationshipStage: "lead",
  },
  {
    id: "client-healthcare",
    name: "MetroCare Clinics",
    industry: "Healthcare",
    relationshipStage: "prospect",
  },
];

export const revenueRecords: RevenueRecord[] = [
  {
    id: "rev-001",
    clientId: "client-logistics-sme",
    date: "2026-08-03",
    description: "Logistics workflow automation milestone",
    category: "automation",
    amount: 340_000,
  },
  {
    id: "rev-002",
    clientId: "client-healthcare",
    date: "2026-08-09",
    description: "Healthcare portal discovery and design sprint",
    category: "custom-software",
    amount: 210_000,
  },
  {
    id: "rev-003",
    clientId: "client-public-safety-lgu",
    productId: "product-safety",
    date: "2026-08-13",
    description: "Safety Platform field validation services",
    category: "client-iot",
    amount: 180_000,
  },
  {
    id: "rev-004",
    date: "2026-08-15",
    description: "Noderno Safety prototype integration license",
    category: "proprietary-product",
    amount: 95_000,
  },
];

export const expenses: Expense[] = [
  {
    id: "exp-001",
    date: "2026-08-04",
    description: "Contract engineering for logistics automation",
    category: "direct-cost",
    amount: 155_000,
    isDirectCost: true,
  },
  {
    id: "exp-002",
    date: "2026-08-08",
    description: "Cloud services and operating tools",
    category: "operations",
    amount: 92_000,
  },
  {
    id: "exp-003",
    date: "2026-08-11",
    description: "Safety Platform hardware test materials",
    category: "rd",
    amount: 170_000,
    programId: "rd-safety-reliability",
    productId: "product-safety",
  },
  {
    id: "exp-004",
    date: "2026-08-14",
    description: "Founder salaries and administration",
    category: "admin",
    amount: 650_000,
  },
  {
    id: "exp-005",
    date: "2026-08-18",
    description: "Pilot partner outreach and sales travel",
    category: "sales",
    amount: 58_000,
  },
];

export const opportunities: Opportunity[] = [
  {
    id: "opp-001",
    clientId: "client-public-safety-lgu",
    title: "Safety Platform pilot with LGU response team",
    value: 1_800_000,
    probability: 0.35,
    stage: "proposal",
    expectedCloseDate: "2026-09-20",
    owner: "CEO",
  },
  {
    id: "opp-002",
    clientId: "client-agri-coop",
    title: "Agriculture monitoring discovery project",
    value: 650_000,
    probability: 0.25,
    stage: "qualified",
    expectedCloseDate: "2026-10-05",
    owner: "Founder",
  },
  {
    id: "opp-003",
    clientId: "client-healthcare",
    title: "Clinic operations dashboard",
    value: 520_000,
    probability: 0.45,
    stage: "negotiation",
    expectedCloseDate: "2026-08-29",
    owner: "CEO",
  },
  {
    id: "opp-004",
    title: "SME website and booking automation",
    value: 240_000,
    probability: 0.6,
    stage: "proposal",
    expectedCloseDate: "2026-08-25",
    owner: "Sales",
  },
  {
    id: "opp-005",
    clientId: "client-logistics-sme",
    title: "Logistics automation phase 2",
    value: 410_000,
    probability: 1,
    stage: "won",
    expectedCloseDate: "2026-08-10",
    owner: "CEO",
  },
];

export const projects: Project[] = [
  {
    id: "project-logistics-automation",
    clientId: "client-logistics-sme",
    name: "Northline Logistics Automation",
    type: "automation",
    status: "active",
    revenueBudget: 760_000,
    directCostBudget: 330_000,
    owner: "Delivery Lead",
    milestones: [
      {
        id: "milestone-logistics-uat",
        title: "UAT workflow signoff",
        dueDate: "2026-08-24",
        status: "active",
      },
      {
        id: "milestone-logistics-launch",
        title: "Launch operating dashboard",
        dueDate: "2026-09-03",
        status: "planned",
      },
    ],
  },
  {
    id: "project-healthcare-portal",
    clientId: "client-healthcare",
    name: "MetroCare Clinics Portal",
    type: "service",
    status: "at-risk",
    revenueBudget: 420_000,
    directCostBudget: 260_000,
    owner: "Product Engineer",
    milestones: [
      {
        id: "milestone-healthcare-copy",
        title: "Confirm clinic content model",
        dueDate: "2026-08-15",
        status: "overdue",
      },
      {
        id: "milestone-healthcare-demo",
        title: "Prototype demo",
        dueDate: "2026-08-27",
        status: "planned",
      },
    ],
  },
  {
    id: "project-safety-validation",
    clientId: "client-public-safety-lgu",
    name: "Safety Outdoor Reliability Validation",
    type: "client-iot",
    status: "active",
    revenueBudget: 180_000,
    directCostBudget: 95_000,
    owner: "R&D Lead",
    milestones: [
      {
        id: "milestone-safety-sos",
        title: "SOS reliability field pass",
        dueDate: "2026-08-30",
        status: "active",
      },
    ],
  },
];

export const rdPrograms: RDProgram[] = [
  {
    id: "rd-safety-reliability",
    title: "Safety Platform Reliability",
    area: "iot",
    status: "active",
    owner: "R&D Lead",
    monthlySpend: 170_000,
    experiments: [
      {
        id: "exp-sos-distance",
        title: "SOS packet reliability across outdoor range",
        hypothesis: "Gateway placement can keep SOS delivery above 95%.",
        status: "active",
      },
      {
        id: "exp-battery-cycle",
        title: "Battery behavior under field duty cycle",
        hypothesis: "Device can complete a day of intermittent alert testing.",
        status: "completed",
        result: "Duty cycle is acceptable with revised sleep interval.",
        reusableOutput: true,
      },
    ],
    findings: [
      {
        id: "finding-sleep-interval",
        title: "Revised device sleep interval improves field runtime",
        sourceExperimentId: "exp-battery-cycle",
        decisionImpact: "Use revised firmware profile for next field run.",
        reusable: true,
      },
    ],
  },
  {
    id: "rd-aiot-patterns",
    title: "AIoT Operations Patterns",
    area: "aiot",
    status: "active",
    owner: "Founder",
    monthlySpend: 68_000,
    experiments: [
      {
        id: "exp-anomaly-rules",
        title: "Rule-first anomaly detection for SME equipment logs",
        hypothesis: "Simple rules can provide value before model training.",
        status: "planned",
      },
    ],
    findings: [
      {
        id: "finding-event-schema",
        title: "Shared event schema for future telemetry modules",
        sourceExperimentId: "exp-anomaly-rules",
        decisionImpact: "Adopt common event fields in future IoT work.",
        reusable: true,
      },
    ],
  },
];

export const products: Product[] = [
  {
    id: "product-safety",
    name: "Noderno Safety Platform",
    category: "safety",
    readiness: 58,
    pilotStatus: "Pilot partner shortlist in progress",
    externalTestingStatus: "Outdoor reliability test pending approval",
    reliability: 0.91,
    cumulativeRDInvestment: 870_000,
    gates: [
      {
        id: "gate-1",
        label: "Gate 1 - Working Vertical Slice",
        order: 1,
        status: "completed",
      },
      {
        id: "gate-2",
        label: "Gate 2 - Reliability",
        order: 2,
        status: "current",
      },
      {
        id: "gate-3",
        label: "Gate 3 - External Validation",
        order: 3,
        status: "next",
      },
      {
        id: "gate-4",
        label: "Gate 4 - Pilot Commitment",
        order: 4,
        status: "next",
      },
      {
        id: "gate-5",
        label: "Gate 5 - Paid Validation",
        order: 5,
        status: "next",
      },
    ],
  },
];

export const objectives: Objective[] = [
  {
    id: "objective-service-revenue",
    title: "Establish sustainable service revenue",
    description: "Use websites, software and automation as the cash engine.",
    progress: 46,
    status: "watch",
    owner: "CEO",
  },
  {
    id: "objective-safety-validation",
    title: "Validate Noderno Safety",
    description: "Advance the flagship product from slice to reliability proof.",
    progress: 58,
    status: "on-track",
    owner: "R&D Lead",
  },
  {
    id: "objective-iot-project",
    title: "Win first commercial IoT project",
    description: "Convert market interest into a paid IoT deployment.",
    progress: 32,
    status: "watch",
    owner: "CEO",
  },
  {
    id: "objective-rd-process",
    title: "Establish the Noderno R&D process",
    description: "Capture hypotheses, experiments, findings and decisions.",
    progress: 41,
    status: "on-track",
    owner: "Founder",
  },
];

export const ceoPriorities: CEOPriority[] = [
  {
    id: "priority-safety-slice",
    title: "Complete Safety vertical slice",
    rationale: "Creates the proof point for pilot conversations.",
    priority: "urgent",
    owner: "CEO",
  },
  {
    id: "priority-paying-client",
    title: "Close first Noderno paying client",
    rationale: "Revenue funds survival and operating cadence.",
    priority: "urgent",
    owner: "CEO",
  },
  {
    id: "priority-qualified-pipeline",
    title: "Build qualified sales pipeline",
    rationale: "Protects the cash engine beyond current work.",
    priority: "high",
    owner: "Sales",
  },
  {
    id: "priority-pilot-outreach",
    title: "Begin Safety pilot-partner outreach",
    rationale: "Moves Safety from internal build to external validation.",
    priority: "high",
    owner: "Founder",
  },
];

export const risks: Risk[] = [
  {
    id: "risk-runway",
    title: "Insufficient cash runway",
    description: "Service revenue may not yet cover operating and R&D spend.",
    probability: "medium",
    impact: "high",
    severity: "attention",
    owner: "CEO",
    mitigation: "Prioritize cash-generating projects and protect minimum runway.",
    trigger: "Runway falls below 6 months.",
    status: "mitigating",
  },
  {
    id: "risk-service-rd-capacity",
    title: "Service work consuming R&D capacity",
    description: "Cash-engine work could delay core technology validation.",
    probability: "high",
    impact: "medium",
    severity: "watch",
    owner: "Founder",
    mitigation: "Reserve explicit R&D allocation after each revenue milestone.",
    trigger: "No active R&D experiment for two consecutive weeks.",
    status: "monitoring",
  },
  {
    id: "risk-pilot-partner",
    title: "Safety pilot partner not identified",
    description: "The product may remain internally validated only.",
    probability: "medium",
    impact: "high",
    severity: "attention",
    owner: "CEO",
    mitigation: "Start LGU and responder outreach before reliability gate closes.",
    trigger: "No committed pilot conversation by September 15.",
    status: "open",
  },
  {
    id: "risk-hardware-reliability",
    title: "Hardware and reliability issues",
    description: "Field conditions may expose connectivity and device limits.",
    probability: "medium",
    impact: "high",
    severity: "attention",
    owner: "R&D Lead",
    mitigation: "Run outdoor reliability tests before pilot commitment.",
    trigger: "SOS reliability remains below 95%.",
    status: "mitigating",
  },
  {
    id: "risk-over-expansion",
    title: "Over-expansion into too many industries",
    description: "Broad ambition could dilute early execution focus.",
    probability: "medium",
    impact: "medium",
    severity: "watch",
    owner: "CEO",
    mitigation: "Use Safety as flagship while keeping other verticals discovery-only.",
    trigger: "More than two active product R&D tracks without revenue support.",
    status: "monitoring",
  },
  {
    id: "risk-founder-dependency",
    title: "Founder dependency",
    description: "Too many decisions and delivery paths rely on founders.",
    probability: "high",
    impact: "medium",
    severity: "watch",
    owner: "CEO",
    mitigation: "Document operating decisions and delegate repeatable work.",
    trigger: "Founder blocks two or more milestones in one week.",
    status: "monitoring",
  },
];

export const decisions: Decision[] = [
  {
    id: "decision-safety-test-budget",
    title: "Approve Safety outdoor reliability test budget",
    context:
      "Reliability testing is needed before external pilot conversations become credible.",
    options: ["Approve full test budget", "Run limited test", "Defer until cash improves"],
    owner: "CEO",
    status: "open",
    priority: "urgent",
    dueDate: "2026-08-22",
  },
  {
    id: "decision-minimum-pricing",
    title: "Establish minimum website project pricing",
    context:
      "Low-margin service work can generate cash but may consume R&D capacity.",
    options: ["Set floor at PHP 120k", "Set floor at PHP 180k", "Price case by case"],
    owner: "CEO",
    status: "open",
    priority: "high",
    dueDate: "2026-08-28",
  },
  {
    id: "decision-rd-allocation",
    title: "Determine R&D allocation policy after revenue stabilizes",
    context:
      "Noderno needs a disciplined way to convert profit into technology progress.",
    options: ["Fixed percent of gross profit", "Gate-based allocation", "Founder review"],
    owner: "Founder",
    status: "open",
    priority: "medium",
    reviewDate: "2026-09-15",
  },
];
