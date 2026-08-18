export type OrganizationRow = {
  id: string;
  name: string;
  slug: string | null;
  default_currency: string;
};

export type OrganizationMembershipRow = {
  id: string;
  organization_id: string;
  user_id: string;
  role: string;
  status: string;
};

export type OpportunityRow = {
  id: string;
  organization_id: string;
  name: string;
  client_name: string | null;
  value: number | string;
  currency: string;
  probability: number | string;
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
  status: string;
  expected_close_date: string | null;
  owner_user_id: string | null;
  source: string | null;
  notes: string | null;
  created_at: string;
};

export type ProjectRow = {
  id: string;
  organization_id: string;
  name: string;
  client_name: string | null;
  project_type: "website" | "software" | "automation" | "client_iot" | "internal" | "other";
  status: "planned" | "active" | "on_hold" | "completed" | "cancelled";
  owner_user_id: string | null;
  start_date: string | null;
  target_end_date: string | null;
  actual_end_date: string | null;
  contract_value: number | string | null;
  currency: string;
  estimated_direct_cost: number | string | null;
  actual_direct_cost: number | string | null;
  risk_state: "normal" | "at_risk" | "critical" | null;
  created_at: string;
};

export type RevenueRecordRow = {
  id: string;
  organization_id: string;
  project_id: string | null;
  description: string | null;
  category: "web" | "software" | "automation" | "iot" | "aiot" | "product" | "maintenance" | "consulting" | "other";
  amount: number | string;
  currency: string;
  recognized_date: string;
  direct_cost: number | string;
  created_at: string;
};

export type ExpenseRow = {
  id: string;
  organization_id: string;
  project_id: string | null;
  rd_program_id: string | null;
  description: string;
  category: "direct_delivery" | "rd" | "sales_marketing" | "payroll" | "software_tools" | "cloud" | "hardware" | "legal_admin" | "other";
  amount: number | string;
  currency: string;
  expense_date: string;
  created_at: string;
};

export type RDProgramRow = {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  status: "planned" | "active" | "paused" | "completed" | "cancelled";
  owner_user_id: string | null;
  budget: number | string | null;
  currency: string;
  start_date: string | null;
  target_end_date: string | null;
  created_at: string;
};

export type RiskRow = {
  id: string;
  organization_id: string;
  title: string;
  description: string | null;
  probability: number;
  impact: number;
  status: "open" | "monitoring" | "mitigating" | "closed" | "archived";
  owner_user_id: string | null;
  mitigation: string | null;
  trigger: string | null;
  review_date: string | null;
  created_at: string;
};

export type DecisionRow = {
  id: string;
  organization_id: string;
  title: string;
  context: string | null;
  status: "open" | "decided" | "deferred" | "cancelled";
  owner_user_id: string | null;
  decision_due_date: string | null;
  final_decision: string | null;
  rationale: string | null;
  decided_at: string | null;
  review_date: string | null;
  created_at: string;
};

export const toNumber = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  return Number(value);
};
