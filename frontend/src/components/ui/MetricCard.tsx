import { Info } from "lucide-react";

import type { HealthStatus } from "../../types/business";
import { StatusBadge } from "./StatusBadge";

type MetricCardProps = {
  label: string;
  value: string;
  context: string;
  trend?: string;
  status?: HealthStatus;
  help?: string;
  loading?: boolean;
  unavailable?: boolean;
};

export const MetricCard = ({
  label,
  value,
  context,
  trend,
  status,
  help,
  loading = false,
  unavailable = false,
}: MetricCardProps) => (
  <article className="min-h-40 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        {loading ? (
          <div className="mt-4 h-8 w-28 rounded-md bg-slate-100" aria-hidden="true" />
        ) : (
          <p
            className={`mt-3 text-2xl font-semibold leading-tight ${
              unavailable ? "text-slate-500" : "text-slate-950"
            }`}
          >
            {value}
          </p>
        )}
      </div>
      {help ? (
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500"
          title={help}
          aria-label={help}
        >
          <Info size={16} aria-hidden="true" />
        </span>
      ) : null}
    </div>
    <p className="mt-3 text-sm leading-6 text-slate-600">{context}</p>
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {status ? <StatusBadge kind="health" status={status} /> : null}
      {trend ? <span className="text-xs font-medium text-blue-700">{trend}</span> : null}
    </div>
  </article>
);
