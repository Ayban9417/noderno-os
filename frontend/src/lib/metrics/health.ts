import type { HealthStatus } from "../../types/business";

export type HealthRuleResult = {
  status: HealthStatus;
  label: string;
  detail: string;
};

export const healthAssumptions = [
  "Runway uses current cash divided by average monthly net burn.",
  "Sales health uses weighted pipeline coverage against a near-term target.",
  "Delivery health watches at-risk project rate and overdue milestones.",
  "R&D health balances active learning with reusable findings and spend discipline.",
  "Product health is based on validation gate progress and readiness signals.",
];

export const getFinanceHealth = (
  runwayMonths: number | null
): HealthRuleResult => {
  if (runwayMonths === null) {
    return {
      status: "unknown",
      label: "Unknown",
      detail: "Not enough burn data to calculate runway.",
    };
  }

  if (runwayMonths > 9) {
    return {
      status: "healthy",
      label: "Healthy",
      detail: "Runway is above 9 months.",
    };
  }

  if (runwayMonths >= 6) {
    return {
      status: "watch",
      label: "Watch",
      detail: "Runway is between 6 and 9 months.",
    };
  }

  if (runwayMonths >= 3) {
    return {
      status: "attention",
      label: "Attention",
      detail: "Runway is between 3 and 6 months.",
    };
  }

  return {
    status: "critical",
    label: "Critical",
    detail: "Runway is below 3 months.",
  };
};

export const getSalesHealth = (
  pipelineCoverage: number | null,
  qualifiedLeads: number
): HealthRuleResult => {
  if (pipelineCoverage === null) {
    return {
      status: "unknown",
      label: "Unknown",
      detail: "Not enough target data to assess sales coverage.",
    };
  }

  if (pipelineCoverage >= 3 && qualifiedLeads >= 3) {
    return {
      status: "healthy",
      label: "Healthy",
      detail: "Pipeline coverage and qualified leads are strong.",
    };
  }

  if (pipelineCoverage >= 1.5) {
    return {
      status: "watch",
      label: "Watch",
      detail: "Pipeline exists, but coverage should improve.",
    };
  }

  return {
    status: "attention",
    label: "Attention",
    detail: "Pipeline coverage is below the near-term target.",
  };
};

export const getDeliveryHealth = (
  projectRiskRate: number | null,
  overdueMilestoneCount: number
): HealthRuleResult => {
  if (projectRiskRate === null) {
    return {
      status: "unknown",
      label: "Unknown",
      detail: "No active delivery portfolio to assess.",
    };
  }

  if (overdueMilestoneCount > 1 || projectRiskRate >= 0.4) {
    return {
      status: "attention",
      label: "Attention",
      detail: "Delivery has overdue or at-risk work.",
    };
  }

  if (overdueMilestoneCount === 1 || projectRiskRate > 0) {
    return {
      status: "watch",
      label: "Watch",
      detail: "Some delivery risk is present.",
    };
  }

  return {
    status: "healthy",
    label: "Healthy",
    detail: "No overdue milestones or at-risk projects.",
  };
};

export const getRDHealth = (
  activeExperiments: number,
  reusableFindings: number,
  rdIntensity: number | null
): HealthRuleResult => {
  if (rdIntensity === null) {
    return {
      status: "unknown",
      label: "Unknown",
      detail: "Not enough gross profit data to assess R&D intensity.",
    };
  }

  if (activeExperiments === 0) {
    return {
      status: "attention",
      label: "Attention",
      detail: "R&D has no active experiments.",
    };
  }

  if (rdIntensity > 0.45) {
    return {
      status: "watch",
      label: "Watch",
      detail: "R&D spend is high relative to gross profit.",
    };
  }

  if (reusableFindings >= 2) {
    return {
      status: "healthy",
      label: "Healthy",
      detail: "R&D is producing reusable findings.",
    };
  }

  return {
    status: "watch",
    label: "Watch",
    detail: "Experiments are active, reusable output is still emerging.",
  };
};

export const getProductHealth = (
  readiness: number,
  reliability: number | null,
  currentGateOrder: number
): HealthRuleResult => {
  if (reliability === null) {
    return {
      status: "unknown",
      label: "Unknown",
      detail: "Reliability data is not available yet.",
    };
  }

  if (currentGateOrder >= 3 && readiness >= 70 && reliability >= 0.95) {
    return {
      status: "healthy",
      label: "Healthy",
      detail: "Product is progressing through external validation.",
    };
  }

  if (readiness >= 50 && reliability >= 0.9) {
    return {
      status: "watch",
      label: "Watch",
      detail: "Validation is progressing, reliability still needs proof.",
    };
  }

  return {
    status: "attention",
    label: "Attention",
    detail: "Product requires focused validation before pilot commitment.",
  };
};
