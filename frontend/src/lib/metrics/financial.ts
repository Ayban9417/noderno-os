import type { Expense, RevenueRecord } from "../../types/business";

const technologyRevenueCategories = new Set([
  "iot",
  "aiot",
  "product",
  "proprietary-product",
]);

export const sumRevenue = (records: RevenueRecord[]) =>
  records.reduce((total, record) => total + record.amount, 0);

export const sumExpenses = (expenses: Expense[]) =>
  expenses.reduce((total, expense) => total + expense.amount, 0);

export const sumDirectCosts = (expenses: Expense[]) =>
  expenses
    .filter(
      (expense) =>
        expense.isDirectCost ||
        expense.category === "direct-cost" ||
        expense.category === "direct_delivery"
    )
    .reduce((total, expense) => total + expense.amount, 0);

export const sumRevenueDirectCosts = (records: RevenueRecord[]) =>
  records.reduce((total, record) => total + (record.directCost ?? 0), 0);

export const sumRDSpend = (expenses: Expense[]) =>
  expenses
    .filter((expense) => expense.category === "rd")
    .reduce((total, expense) => total + expense.amount, 0);

export const calculateRunwayMonths = (
  cashBalance: number,
  averageMonthlyNetBurn: number
) => {
  if (cashBalance <= 0 || averageMonthlyNetBurn <= 0) {
    return null;
  }

  return cashBalance / averageMonthlyNetBurn;
};

export const calculateGrossMargin = (revenue: number, directCosts: number) => {
  if (revenue <= 0 || directCosts < 0) {
    return null;
  }

  return (revenue - directCosts) / revenue;
};

export const calculateRDIntensity = (
  rdSpending: number,
  grossProfit: number
) => {
  if (rdSpending < 0 || grossProfit <= 0) {
    return null;
  }

  return rdSpending / grossProfit;
};

export const calculateTechnologyRevenueRatio = (
  revenueRecords: RevenueRecord[]
) => {
  const totalRevenue = sumRevenue(revenueRecords);

  if (totalRevenue <= 0) {
    return null;
  }

  const technologyRevenue = revenueRecords
    .filter((record) => technologyRevenueCategories.has(record.category))
    .reduce((total, record) => total + record.amount, 0);

  return technologyRevenue / totalRevenue;
};

export const calculateAverageMonthlyNetBurn = (
  revenueRecords: RevenueRecord[],
  expenses: Expense[],
  months = 1
) => {
  if (months <= 0) {
    return null;
  }

  const netBurn = sumExpenses(expenses) - sumRevenue(revenueRecords);

  return netBurn > 0 ? netBurn / months : 0;
};

export const calculateGrossProfit = (revenue: number, directCosts: number) => {
  if (revenue <= 0 || directCosts < 0) {
    return null;
  }

  return revenue - directCosts;
};
