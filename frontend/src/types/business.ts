export type HealthStatus =
  | "healthy"
  | "watch"
  | "attention"
  | "critical"
  | "unknown";

export type Priority = "low" | "medium" | "high" | "urgent";

export type RevenueCategory =
  | "website"
  | "custom-software"
  | "automation"
  | "client-iot"
  | "iot"
  | "aiot"
  | "proprietary-product";

export type ExpenseCategory =
  | "direct-cost"
  | "operations"
  | "sales"
  | "rd"
  | "product"
  | "admin";

export type Client = {
  id: string;
  name: string;
  industry: string;
  relationshipStage: "lead" | "prospect" | "active" | "past";
};

export type RevenueRecord = {
  id: string;
  clientId?: string;
  productId?: string;
  date: string;
  description: string;
  category: RevenueCategory;
  amount: number;
};

export type Expense = {
  id: string;
  date: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  isDirectCost?: boolean;
  programId?: string;
  productId?: string;
};

export type Opportunity = {
  id: string;
  clientId?: string;
  title: string;
  value: number;
  probability: number;
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
  expectedCloseDate: string;
  owner: string;
};

export type Milestone = {
  id: string;
  title: string;
  dueDate: string;
  status: "planned" | "active" | "completed" | "overdue" | "blocked";
};

export type Project = {
  id: string;
  clientId?: string;
  name: string;
  type: "service" | "automation" | "client-iot" | "internal";
  status: "active" | "paused" | "completed" | "at-risk";
  revenueBudget: number;
  directCostBudget: number;
  milestones: Milestone[];
  owner: string;
};

export type Experiment = {
  id: string;
  title: string;
  hypothesis: string;
  status: "planned" | "active" | "completed" | "inconclusive";
  result?: string;
  reusableOutput?: boolean;
};

export type Finding = {
  id: string;
  title: string;
  sourceExperimentId: string;
  decisionImpact: string;
  reusable: boolean;
};

export type RDProgram = {
  id: string;
  title: string;
  area: "iot" | "aiot" | "embedded" | "connectivity" | "hardware" | "ai";
  status: "active" | "paused" | "completed";
  owner: string;
  monthlySpend: number;
  experiments: Experiment[];
  findings: Finding[];
};

export type ProductGate = {
  id: string;
  label: string;
  order: number;
  status: "completed" | "current" | "next" | "blocked";
};

export type Product = {
  id: string;
  name: string;
  category: "safety" | "agriculture" | "industrial" | "infrastructure" | "software";
  readiness: number;
  pilotStatus: string;
  externalTestingStatus: string;
  reliability: number | null;
  cumulativeRDInvestment: number;
  gates: ProductGate[];
};

export type ObjectiveStatus = "on-track" | "watch" | "at-risk" | "complete";

export type Objective = {
  id: string;
  title: string;
  description: string;
  progress: number;
  status: ObjectiveStatus;
  owner?: string;
};

export type KeyResult = {
  id: string;
  objectiveId: string;
  title: string;
  target: string;
  current: string;
  status: ObjectiveStatus;
};

export type Risk = {
  id: string;
  title: string;
  description: string;
  probability: "low" | "medium" | "high";
  impact: "low" | "medium" | "high";
  severity: HealthStatus;
  owner: string;
  mitigation: string;
  trigger: string;
  status: "open" | "monitoring" | "mitigating" | "closed";
};

export type Decision = {
  id: string;
  title: string;
  context: string;
  options: string[];
  owner: string;
  status: "open" | "decided" | "deferred";
  priority: Priority;
  dueDate?: string;
  finalDecision?: string;
  rationale?: string;
  reviewDate?: string;
};

export type CEOPriority = {
  id: string;
  title: string;
  rationale: string;
  priority: Priority;
  owner: string;
};
