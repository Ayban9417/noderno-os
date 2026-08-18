import {
  ceoPriorities,
  companySnapshot,
  decisions,
  expenses,
  objectives,
  opportunities,
  products,
  projects,
  rdPrograms,
  reportingPeriod,
  revenueRecords,
  risks,
} from "../../../data/seed/companyData";
import { formatCurrency, formatMonths, formatPercent } from "../../../lib/formatters/number";
import {
  calculateAverageMonthlyNetBurn,
  calculateGrossMargin,
  calculateGrossProfit,
  calculateRDIntensity,
  calculateRunwayMonths,
  calculateTechnologyRevenueRatio,
  sumDirectCosts,
  sumRDSpend,
  sumRevenueDirectCosts,
  sumRevenue,
} from "../../../lib/metrics/financial";
import {
  getDeliveryHealth,
  getFinanceHealth,
  getProductHealth,
  getRDHealth,
  getSalesHealth,
  healthAssumptions,
  type HealthRuleResult,
} from "../../../lib/metrics/health";
import {
  calculateAverageProjectGrossMargin,
  calculateProjectRiskRate,
  getOverdueMilestones,
  getUpcomingMilestones,
} from "../../../lib/metrics/projects";
import {
  calculatePipelineCoverage,
  calculateTotalOpenPipeline,
  calculateWeightedPipeline,
  countOpportunitiesByStage,
} from "../../../lib/metrics/sales";
import type {
  CEOPriority,
  Decision,
  HealthStatus,
  Objective,
  Product,
  Risk,
} from "../../../types/business";

type CommandCenterInput = {
  live?: boolean;
  cashBalance?: number | null;
  revenueRecords?: typeof revenueRecords;
  expenses?: typeof expenses;
  opportunities?: typeof opportunities;
  projects?: typeof projects;
  rdPrograms?: typeof rdPrograms;
  risks?: typeof risks;
  decisions?: typeof decisions;
};

export type ExecutiveMetric = {
  id: string;
  label: string;
  value: string;
  context: string;
  trend?: string;
  status?: HealthStatus;
  help?: string;
  unavailable?: boolean;
};

export type HealthArea = HealthRuleResult & {
  id: string;
  area: string;
};

export type CommandCenterViewModel = {
  dataMode: "live-hybrid" | "demo-seed";
  reportingPeriod: typeof reportingPeriod;
  assumptions: string[];
  executiveMetrics: ExecutiveMetric[];
  companyHealth: HealthArea[];
  sales: {
    totalPipeline: number;
    weightedPipeline: number;
    qualifiedLeads: number;
    activeProposals: number;
    wonThisMonth: number;
    pipelineCoverage: number | null;
  };
  delivery: {
    activeProjects: number;
    atRiskProjects: number;
    overdueMilestones: ReturnType<typeof getOverdueMilestones>;
    averageGrossMargin: number | null;
    upcomingMilestones: ReturnType<typeof getUpcomingMilestones>;
  };
  rd: {
    spendThisMonth: number;
    intensity: number | null;
    activePrograms: number;
    activeExperiments: number;
    completedExperiments: number;
    reusableFindings: number;
  };
  safetyProduct: Product;
  objectives: Objective[];
  priorities: CEOPriority[];
  topRisks: Risk[];
  decisionsRequired: Decision[];
};

const riskOrder: Record<HealthStatus, number> = {
  critical: 5,
  attention: 4,
  watch: 3,
  unknown: 2,
  healthy: 1,
};

const getCurrentGate = (product: Product) =>
  product.gates.find((gate) => gate.status === "current") ?? product.gates[0];

const getNextGate = (product: Product) =>
  product.gates.find((gate) => gate.status === "next") ?? null;

export const buildCommandCenterViewModel = (
  input: CommandCenterInput = {}
): CommandCenterViewModel => {
  const revenueSource = input.revenueRecords ?? revenueRecords;
  const expenseSource = input.expenses ?? expenses;
  const opportunitySource = input.opportunities ?? opportunities;
  const projectSource = input.projects ?? projects;
  const rdProgramSource = input.rdPrograms ?? rdPrograms;
  const riskSource = input.risks ?? risks;
  const decisionSource = input.decisions ?? decisions;
  const cashBalance = input.cashBalance ?? (input.live ? null : companySnapshot.cashBalance);

  const revenue = sumRevenue(revenueSource);
  const directCosts = sumRevenueDirectCosts(revenueSource) || sumDirectCosts(expenseSource);
  const grossProfit = calculateGrossProfit(revenue, directCosts);
  const grossMargin = calculateGrossMargin(revenue, directCosts);
  const rdSpend = sumRDSpend(expenseSource);
  const rdIntensity = calculateRDIntensity(rdSpend, grossProfit ?? 0);
  const technologyRevenueRatio = calculateTechnologyRevenueRatio(revenueSource);
  const averageMonthlyNetBurn = calculateAverageMonthlyNetBurn(
    revenueSource,
    expenseSource
  );
  const runwayMonths =
    cashBalance === null ? null : calculateRunwayMonths(cashBalance, averageMonthlyNetBurn ?? 0);

  const totalPipeline = calculateTotalOpenPipeline(opportunitySource);
  const weightedPipeline = calculateWeightedPipeline(opportunitySource);
  const qualifiedLeads = countOpportunitiesByStage(opportunitySource, "qualified");
  const activeProposals = countOpportunitiesByStage(opportunitySource, "proposal");
  const wonThisMonth = countOpportunitiesByStage(opportunitySource, "won");
  const pipelineCoverage = calculatePipelineCoverage(
    weightedPipeline,
    reportingPeriod.futureRevenueTarget
  );

  const activeProjects = projectSource.filter(
    (project) => project.status === "active" || project.status === "at-risk"
  );
  const atRiskProjects = projectSource.filter((project) => project.status === "at-risk");
  const overdueMilestones = getOverdueMilestones(projectSource);
  const upcomingMilestones = getUpcomingMilestones(projectSource);
  const averageGrossMargin = calculateAverageProjectGrossMargin(projectSource);
  const projectRiskRate = calculateProjectRiskRate(projectSource);

  const activePrograms = rdProgramSource.filter((program) => program.status === "active");
  const allExperiments = rdProgramSource.flatMap((program) => program.experiments);
  const allFindings = rdProgramSource.flatMap((program) => program.findings);
  const activeExperiments = allExperiments.filter(
    (experiment) => experiment.status === "active"
  ).length;
  const completedExperiments = allExperiments.filter(
    (experiment) => experiment.status === "completed"
  ).length;
  const reusableFindings = allFindings.filter((finding) => finding.reusable).length;

  const safetyProduct = products[0];
  const currentGate = getCurrentGate(safetyProduct);
  const nextGate = getNextGate(safetyProduct);

  const financeHealth = getFinanceHealth(runwayMonths);
  const salesHealth = getSalesHealth(pipelineCoverage, qualifiedLeads);
  const deliveryHealth = getDeliveryHealth(
    projectRiskRate,
    overdueMilestones.length
  );
  const rdHealth = getRDHealth(activeExperiments, reusableFindings, rdIntensity);
  const productHealth = getProductHealth(
    safetyProduct.readiness,
    safetyProduct.reliability,
    currentGate.order
  );

  return {
    dataMode: input.live ? "live-hybrid" : "demo-seed",
    reportingPeriod,
    assumptions: healthAssumptions,
    executiveMetrics: [
      {
        id: "revenue-mtd",
        label: "Revenue MTD",
        value: formatCurrency(revenue),
        context: input.live
          ? "Live recognized revenue from revenue records."
          : "Service and technology revenue recognized this month.",
        trend: input.live ? undefined : "+14% vs July demo baseline",
        status: "healthy",
        help: "Calculated from RevenueRecord entries in the current reporting period.",
      },
      {
        id: "cash-balance",
        label: "Cash Balance",
        value: formatCurrency(cashBalance),
        context: input.live
          ? "Manual cash account tracking is not implemented in v0.3."
          : "Operating cash available for survival and R&D discipline.",
        status: financeHealth.status,
        unavailable: cashBalance === null,
      },
      {
        id: "runway",
        label: "Runway",
        value: formatMonths(runwayMonths),
        context: "Cash balance divided by average monthly net burn.",
        status: financeHealth.status,
        unavailable: runwayMonths === null,
      },
      {
        id: "gross-margin",
        label: "Gross Margin",
        value: formatPercent(grossMargin),
        context: "Revenue less direct delivery costs.",
        status: grossMargin === null ? "unknown" : grossMargin >= 0.45 ? "healthy" : "watch",
      },
      {
        id: "rd-investment",
        label: "R&D Investment",
        value: formatCurrency(rdSpend),
        context: "Current-month spend on experiments and reusable technology.",
        status: rdHealth.status,
      },
      {
        id: "technology-ratio",
        label: "Technology Revenue Ratio",
        value: formatPercent(technologyRevenueRatio),
        context: "IoT, AIoT and proprietary product revenue over total revenue.",
        status:
          technologyRevenueRatio === null
            ? "unknown"
            : technologyRevenueRatio >= 0.25
              ? "healthy"
              : "watch",
        help: "Measures whether revenue is shifting toward Noderno's intended technology direction.",
      },
    ],
    companyHealth: [
      { id: "finance", area: "Finance", ...financeHealth },
      { id: "sales", area: "Sales", ...salesHealth },
      { id: "delivery", area: "Delivery", ...deliveryHealth },
      { id: "rd", area: "R&D", ...rdHealth },
      { id: "product", area: "Product", ...productHealth },
    ],
    sales: {
      totalPipeline,
      weightedPipeline,
      qualifiedLeads,
      activeProposals,
      wonThisMonth,
      pipelineCoverage,
    },
    delivery: {
      activeProjects: activeProjects.length,
      atRiskProjects: atRiskProjects.length,
      overdueMilestones,
      averageGrossMargin,
      upcomingMilestones,
    },
    rd: {
      spendThisMonth: rdSpend,
      intensity: rdIntensity,
      activePrograms: activePrograms.length,
      activeExperiments,
      completedExperiments,
      reusableFindings,
    },
    safetyProduct: {
      ...safetyProduct,
      gates: safetyProduct.gates.map((gate) =>
        nextGate && gate.id === nextGate.id ? { ...gate } : gate
      ),
    },
    objectives,
    priorities: ceoPriorities,
    topRisks: [...riskSource]
      .sort((left, right) => riskOrder[right.severity] - riskOrder[left.severity])
      .slice(0, 4),
    decisionsRequired: decisionSource
      .filter((decision) => decision.status === "open")
      .sort((left, right) => {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[right.priority] - priorityOrder[left.priority];
      }),
  };
};
