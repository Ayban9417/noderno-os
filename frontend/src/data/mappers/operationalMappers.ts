import type {
  Decision,
  Expense,
  HealthStatus,
  Opportunity,
  Project,
  RDProgram,
  RevenueRecord,
  Risk,
} from "../../types/business";
import type {
  DecisionRow,
  ExpenseRow,
  OpportunityRow,
  ProjectRow,
  RDProgramRow,
  RevenueRecordRow,
  RiskRow,
} from "../database/operationalRows";
import { toNumber } from "../database/operationalRows";

const riskSeverityFromScore = (score: number): HealthStatus => {
  if (score >= 20) return "critical";
  if (score >= 12) return "attention";
  if (score >= 6) return "watch";
  return "healthy";
};

export const opportunityRowToDomain = (row: OpportunityRow): Opportunity => ({
  id: row.id,
  title: row.name,
  value: toNumber(row.value),
  probability: toNumber(row.probability),
  stage: row.stage,
  expectedCloseDate: row.expected_close_date ?? "",
  owner: row.owner_user_id ?? "Unassigned",
  clientName: row.client_name ?? undefined,
  source: row.source ?? undefined,
  notes: row.notes ?? undefined,
});

export const projectRowToDomain = (row: ProjectRow): Project => ({
  id: row.id,
  name: row.name,
  clientName: row.client_name ?? undefined,
  type: row.project_type,
  status: row.risk_state === "at_risk" ? "at-risk" : row.status,
  revenueBudget: toNumber(row.contract_value),
  directCostBudget: toNumber(row.estimated_direct_cost),
  actualDirectCost: toNumber(row.actual_direct_cost),
  riskState: row.risk_state ?? "normal",
  milestones: [],
  owner: row.owner_user_id ?? "Unassigned",
  startDate: row.start_date ?? undefined,
  targetEndDate: row.target_end_date ?? undefined,
  currency: row.currency,
});

export const revenueRecordRowToDomain = (row: RevenueRecordRow): RevenueRecord => ({
  id: row.id,
  projectId: row.project_id ?? undefined,
  date: row.recognized_date,
  description: row.description ?? "Recognized revenue",
  category: row.category,
  amount: toNumber(row.amount),
  directCost: toNumber(row.direct_cost),
  currency: row.currency,
});

export const expenseRowToDomain = (row: ExpenseRow): Expense => ({
  id: row.id,
  date: row.expense_date,
  description: row.description,
  category: row.category,
  amount: toNumber(row.amount),
  isDirectCost: row.category === "direct_delivery",
  projectId: row.project_id ?? undefined,
  programId: row.rd_program_id ?? undefined,
  currency: row.currency,
});

export const rdProgramRowToDomain = (row: RDProgramRow): RDProgram => ({
  id: row.id,
  title: row.name,
  area: "iot",
  status: row.status === "cancelled" ? "paused" : row.status,
  owner: row.owner_user_id ?? "Unassigned",
  monthlySpend: 0,
  budget: toNumber(row.budget),
  description: row.description ?? undefined,
  startDate: row.start_date ?? undefined,
  targetEndDate: row.target_end_date ?? undefined,
  experiments: [],
  findings: [],
});

export const riskRowToDomain = (row: RiskRow): Risk => ({
  id: row.id,
  title: row.title,
  description: row.description ?? "",
  probability: row.probability >= 4 ? "high" : row.probability >= 3 ? "medium" : "low",
  impact: row.impact >= 4 ? "high" : row.impact >= 3 ? "medium" : "low",
  severity: riskSeverityFromScore(row.probability * row.impact),
  owner: row.owner_user_id ?? "Unassigned",
  mitigation: row.mitigation ?? "No mitigation recorded.",
  trigger: row.trigger ?? "No trigger recorded.",
  reviewDate: row.review_date ?? undefined,
  status: row.status === "archived" ? "closed" : row.status,
});

export const decisionRowToDomain = (row: DecisionRow): Decision => ({
  id: row.id,
  title: row.title,
  context: row.context ?? "",
  options: [],
  owner: row.owner_user_id ?? "Unassigned",
  status: row.status === "cancelled" ? "deferred" : row.status,
  priority: row.status === "open" ? "high" : "medium",
  dueDate: row.decision_due_date ?? undefined,
  finalDecision: row.final_decision ?? undefined,
  rationale: row.rationale ?? undefined,
  reviewDate: row.review_date ?? undefined,
});
