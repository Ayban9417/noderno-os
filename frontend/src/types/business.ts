export type HealthStatus =
  | "healthy"
  | "watch"
  | "attention"
  | "critical"
  | "unknown";

export type Priority = "low" | "medium" | "high" | "urgent";

export type RevenueCategory =
  | "website"
  | "web"
  | "custom-software"
  | "software"
  | "automation"
  | "client-iot"
  | "iot"
  | "aiot"
  | "proprietary-product"
  | "product"
  | "maintenance"
  | "consulting"
  | "other";

export type ExpenseCategory =
  | "direct-cost"
  | "direct_delivery"
  | "operations"
  | "sales"
  | "sales_marketing"
  | "rd"
  | "product"
  | "admin"
  | "payroll"
  | "software_tools"
  | "cloud"
  | "hardware"
  | "legal_admin"
  | "other";

export type Client = {
  id: string;
  name: string;
  industry: string;
  relationshipStage: "lead" | "prospect" | "active" | "past";
};

export type RevenueRecord = {
  id: string;
  clientId?: string;
  projectId?: string;
  productId?: string;
  date: string;
  description: string;
  category: RevenueCategory;
  amount: number;
  directCost?: number;
  currency?: string;
};

export type Expense = {
  id: string;
  date: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  isDirectCost?: boolean;
  projectId?: string;
  programId?: string;
  productId?: string;
  currency?: string;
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
  clientName?: string;
  source?: string;
  notes?: string;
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
  clientName?: string;
  name: string;
  type: "website" | "software" | "service" | "automation" | "client-iot" | "client_iot" | "internal" | "other";
  status: "planned" | "active" | "paused" | "on_hold" | "completed" | "cancelled" | "at-risk";
  revenueBudget: number;
  directCostBudget: number;
  actualDirectCost?: number;
  riskState?: "normal" | "at_risk" | "critical";
  milestones: Milestone[];
  owner: string;
  startDate?: string;
  targetEndDate?: string;
  currency?: string;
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
  status: "planned" | "active" | "paused" | "completed" | "cancelled";
  owner: string;
  monthlySpend: number;
  budget?: number;
  description?: string;
  startDate?: string;
  targetEndDate?: string;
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
  reviewDate?: string;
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
