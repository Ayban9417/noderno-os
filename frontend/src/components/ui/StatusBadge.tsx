import type { HealthStatus, ObjectiveStatus, Priority } from "../../types/business";
import {
  healthStatusClasses,
  healthStatusLabel,
  objectiveStatusClasses,
  priorityClasses,
} from "./statusStyles";

type StatusBadgeProps =
  | {
      kind: "health";
      status: HealthStatus;
      label?: string;
    }
  | {
      kind: "objective";
      status: ObjectiveStatus;
      label?: string;
    }
  | {
      kind: "priority";
      status: Priority;
      label?: string;
    };

const getClassName = (props: StatusBadgeProps) => {
  if (props.kind === "health") {
    return healthStatusClasses[props.status];
  }

  if (props.kind === "objective") {
    return objectiveStatusClasses[props.status];
  }

  return priorityClasses[props.status];
};

const getLabel = (props: StatusBadgeProps) => {
  if (props.label) {
    return props.label;
  }

  if (props.kind === "health") {
    return healthStatusLabel[props.status];
  }

  return props.status
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

export const StatusBadge = (props: StatusBadgeProps) => (
  <span
    className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium ${getClassName(
      props
    )}`}
  >
    {getLabel(props)}
  </span>
);
