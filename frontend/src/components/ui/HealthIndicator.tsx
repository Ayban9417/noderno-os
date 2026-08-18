import type { HealthStatus } from "../../types/business";
import { StatusBadge } from "./StatusBadge";
import { healthDotClasses } from "./statusStyles";

type HealthIndicatorProps = {
  area: string;
  status: HealthStatus;
  detail: string;
};

export const HealthIndicator = ({ area, status, detail }: HealthIndicatorProps) => (
  <article className="rounded-lg border border-slate-200 p-4">
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <span
          className={`h-2.5 w-2.5 rounded-full ${healthDotClasses[status]}`}
          aria-hidden="true"
        />
        <h3 className="text-sm font-semibold text-slate-950">{area}</h3>
      </div>
      <StatusBadge kind="health" status={status} />
    </div>
    <p className="mt-3 text-sm leading-6 text-slate-600">{detail}</p>
  </article>
);
