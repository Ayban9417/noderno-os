import type { Opportunity } from "../../types/business";

const normalizeProbability = (probability: number) => {
  if (!Number.isFinite(probability)) {
    return 0;
  }

  return Math.min(1, Math.max(0, probability));
};

export const calculateWeightedPipeline = (opportunities: Opportunity[]) =>
  opportunities
    .filter((opportunity) => !["won", "lost"].includes(opportunity.stage))
    .reduce(
      (total, opportunity) =>
        total + Math.max(0, opportunity.value) * normalizeProbability(opportunity.probability),
      0
    );

export const calculatePipelineCoverage = (
  weightedPipeline: number,
  futureRevenueTarget: number
) => {
  if (futureRevenueTarget <= 0 || weightedPipeline < 0) {
    return null;
  }

  return weightedPipeline / futureRevenueTarget;
};

export const countOpportunitiesByStage = (
  opportunities: Opportunity[],
  stage: Opportunity["stage"]
) => opportunities.filter((opportunity) => opportunity.stage === stage).length;

export const calculateTotalOpenPipeline = (opportunities: Opportunity[]) =>
  opportunities
    .filter((opportunity) => !["won", "lost"].includes(opportunity.stage))
    .reduce((total, opportunity) => total + opportunity.value, 0);
