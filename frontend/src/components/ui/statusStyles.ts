import type { HealthStatus, ObjectiveStatus, Priority } from "../../types/business";

export const healthStatusLabel: Record<HealthStatus, string> = {
  healthy: "Healthy",
  watch: "Watch",
  attention: "Attention",
  critical: "Critical",
  unknown: "Unknown",
};

export const healthStatusClasses: Record<HealthStatus, string> = {
  healthy: "border-emerald-200 bg-emerald-50 text-emerald-800",
  watch: "border-amber-200 bg-amber-50 text-amber-800",
  attention: "border-orange-200 bg-orange-50 text-orange-800",
  critical: "border-red-200 bg-red-50 text-red-800",
  unknown: "border-slate-200 bg-slate-50 text-slate-600",
};

export const healthDotClasses: Record<HealthStatus, string> = {
  healthy: "bg-emerald-500",
  watch: "bg-amber-500",
  attention: "bg-orange-500",
  critical: "bg-red-500",
  unknown: "bg-slate-400",
};

export const objectiveStatusClasses: Record<ObjectiveStatus, string> = {
  "on-track": "border-blue-200 bg-blue-50 text-blue-800",
  watch: "border-amber-200 bg-amber-50 text-amber-800",
  "at-risk": "border-orange-200 bg-orange-50 text-orange-800",
  complete: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export const priorityClasses: Record<Priority, string> = {
  urgent: "border-red-200 bg-red-50 text-red-800",
  high: "border-orange-200 bg-orange-50 text-orange-800",
  medium: "border-blue-200 bg-blue-50 text-blue-800",
  low: "border-slate-200 bg-slate-50 text-slate-700",
};
