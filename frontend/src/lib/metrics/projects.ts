import type { Project } from "../../types/business";

export const calculateProjectGrossMargin = (project: Project) => {
  if (project.revenueBudget <= 0 || project.directCostBudget < 0) {
    return null;
  }

  return (project.revenueBudget - project.directCostBudget) / project.revenueBudget;
};

export const calculateAverageProjectGrossMargin = (projects: Project[]) => {
  const margins = projects
    .map(calculateProjectGrossMargin)
    .filter((margin): margin is number => margin !== null);

  if (margins.length === 0) {
    return null;
  }

  return margins.reduce((total, margin) => total + margin, 0) / margins.length;
};

export const calculateProjectRiskRate = (projects: Project[]) => {
  const activeProjects = projects.filter((project) => project.status !== "completed");

  if (activeProjects.length === 0) {
    return null;
  }

  const atRiskProjects = activeProjects.filter(
    (project) => project.status === "at-risk"
  );

  return atRiskProjects.length / activeProjects.length;
};

export const getOverdueMilestones = (projects: Project[]) =>
  projects.flatMap((project) =>
    project.milestones
      .filter((milestone) => milestone.status === "overdue")
      .map((milestone) => ({
        ...milestone,
        projectName: project.name,
      }))
  );

export const getUpcomingMilestones = (projects: Project[]) =>
  projects
    .flatMap((project) =>
      project.milestones
        .filter((milestone) => ["planned", "active"].includes(milestone.status))
        .map((milestone) => ({
          ...milestone,
          projectName: project.name,
        }))
    )
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate))
    .slice(0, 4);
