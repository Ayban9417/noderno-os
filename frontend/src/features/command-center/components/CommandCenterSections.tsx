import {
  AlertTriangle,
  CalendarClock,
  ClipboardCheck,
  FlaskConical,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import type { ReactNode } from "react";

import { HealthIndicator } from "../../../components/ui/HealthIndicator";
import { MetricCard } from "../../../components/ui/MetricCard";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import { SectionCard } from "../../../components/ui/SectionCard";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { formatCurrency, formatPercent } from "../../../lib/formatters/number";
import type { CommandCenterViewModel } from "../domain/commandCenterViewModel";

type CommandCenterSectionsProps = {
  viewModel: CommandCenterViewModel;
};

export const DemoDataNotice = ({ viewModel }: CommandCenterSectionsProps) => (
  <div className="flex flex-col gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900 sm:flex-row sm:items-center sm:justify-between">
    <p>
      {viewModel.dataMode === "live-hybrid"
        ? "Live operational records power finance, sales, delivery, R&D, risks and decisions. Safety, strategy and CEO priorities remain manual/demo in v0.3."
        : "Demo seed data is being used for Phase 1. Metrics are calculated from records, not hardcoded dashboard values."}
    </p>
    <span className="font-semibold">
      {viewModel.dataMode === "live-hybrid" ? "LIVE + MANUAL" : viewModel.reportingPeriod.mode}
    </span>
  </div>
);

export const ExecutiveKpiStrip = ({ viewModel }: CommandCenterSectionsProps) => (
  <section
    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6"
    aria-label="Executive KPI strip"
  >
    {viewModel.executiveMetrics.map((metric) => (
      <MetricCard key={metric.id} {...metric} />
    ))}
  </section>
);

export const CompanyHealthSection = ({ viewModel }: CommandCenterSectionsProps) => (
  <SectionCard
    title="Company Health"
    description="Executive status by operating area using initial rule-based thresholds."
  >
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {viewModel.companyHealth.map((area) => (
        <HealthIndicator
          key={area.id}
          area={area.area}
          status={area.status}
          detail={area.detail}
        />
      ))}
    </div>
    <div className="mt-5 rounded-lg bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-950">Health assumptions</p>
      <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 lg:grid-cols-2">
        {viewModel.assumptions.map((assumption) => (
          <li key={assumption}>{assumption}</li>
        ))}
      </ul>
    </div>
  </SectionCard>
);

export const SalesAndDeliverySection = ({ viewModel }: CommandCenterSectionsProps) => (
  <div className="grid gap-6 xl:grid-cols-2">
    <SectionCard
      title="Sales Pipeline"
      description="Cash-engine momentum and future revenue coverage."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <SummaryTile
          icon={<WalletCards size={18} />}
          label="Total Pipeline"
          value={formatCurrency(viewModel.sales.totalPipeline)}
        />
        <SummaryTile
          icon={<ClipboardCheck size={18} />}
          label="Weighted Pipeline"
          value={formatCurrency(viewModel.sales.weightedPipeline)}
        />
        <SummaryTile label="Qualified Leads" value={String(viewModel.sales.qualifiedLeads)} />
        <SummaryTile label="Active Proposals" value={String(viewModel.sales.activeProposals)} />
        <SummaryTile label="Won This Month" value={String(viewModel.sales.wonThisMonth)} />
        <SummaryTile
          label="Pipeline Coverage"
          value={formatPercent(viewModel.sales.pipelineCoverage)}
        />
      </div>
    </SectionCard>

    <SectionCard
      title="Project Delivery"
      description="Delivery risk and margin signals for service revenue quality."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <SummaryTile label="Active Projects" value={String(viewModel.delivery.activeProjects)} />
        <SummaryTile label="At-Risk Projects" value={String(viewModel.delivery.atRiskProjects)} />
        <SummaryTile
          label="Overdue Milestones"
          value={String(viewModel.delivery.overdueMilestones.length)}
        />
        <SummaryTile
          label="Average Gross Margin"
          value={formatPercent(viewModel.delivery.averageGrossMargin)}
        />
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-slate-950">Upcoming Milestones</h3>
        <div className="mt-3 space-y-3">
          {viewModel.delivery.upcomingMilestones.map((milestone) => (
            <div
              key={milestone.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3"
            >
              <div>
                <p className="text-sm font-medium text-slate-950">{milestone.title}</p>
                <p className="mt-1 text-xs text-slate-500">{milestone.projectName}</p>
              </div>
              <span className="text-xs font-medium text-slate-600">
                {milestone.dueDate}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  </div>
);

export const RDAndSafetySection = ({ viewModel }: CommandCenterSectionsProps) => {
  const currentGate = viewModel.safetyProduct.gates.find(
    (gate) => gate.status === "current"
  );
  const nextGate = viewModel.safetyProduct.gates.find((gate) => gate.status === "next");

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.15fr]">
      <SectionCard
        title="R&D Function"
        description="Learning velocity, experiment activity and reusable technology output."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SummaryTile
            icon={<FlaskConical size={18} />}
            label="R&D Spend This Month"
            value={formatCurrency(viewModel.rd.spendThisMonth)}
          />
          <SummaryTile
            label="R&D % of Gross Profit"
            value={formatPercent(viewModel.rd.intensity)}
          />
          <SummaryTile label="Active R&D Programs" value={String(viewModel.rd.activePrograms)} />
          <SummaryTile label="Active Experiments" value={String(viewModel.rd.activeExperiments)} />
          <SummaryTile
            label="Completed Experiments"
            value={String(viewModel.rd.completedExperiments)}
          />
          <SummaryTile
            label="Reusable Findings / Components"
            value={String(viewModel.rd.reusableFindings)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Noderno Safety Flagship"
        description="Current flagship IoT product and R&D proving ground."
      >
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <ProgressBar
              label="Product Readiness"
              value={viewModel.safetyProduct.readiness}
            />
            <SummaryTile
              icon={<ShieldCheck size={18} />}
              label="SOS Reliability"
              value={
                viewModel.safetyProduct.reliability === null
                  ? "Not enough data"
                  : formatPercent(viewModel.safetyProduct.reliability)
              }
            />
            <SummaryTile
              label="Cumulative R&D Investment"
              value={formatCurrency(viewModel.safetyProduct.cumulativeRDInvestment)}
            />
          </div>

          <div className="space-y-3">
            <ProductSignal
              label="Current Validation Gate"
              value={currentGate?.label ?? "Not enough data"}
            />
            <ProductSignal label="Pilot Status" value={viewModel.safetyProduct.pilotStatus} />
            <ProductSignal
              label="External Testing Status"
              value={viewModel.safetyProduct.externalTestingStatus}
            />
            <ProductSignal
              label="Next Validation Gate"
              value={nextGate?.label ?? "Not enough data"}
            />
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export const StrategyAndPrioritiesSection = ({
  viewModel,
}: CommandCenterSectionsProps) => (
  <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
    <SectionCard
      title="Strategic Objectives"
      description="Company objectives are not tasks; they connect strategy to programs and results."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {viewModel.objectives.map((objective) => (
          <article key={objective.id} className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-950">
                {objective.title}
              </h3>
              <StatusBadge kind="objective" status={objective.status} />
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {objective.description}
            </p>
            <div className="mt-4">
              <ProgressBar label="Progress" value={objective.progress} />
            </div>
            {objective.owner ? (
              <p className="mt-3 text-xs font-medium text-slate-500">
                Owner: {objective.owner}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </SectionCard>

    <SectionCard
      title="CEO Priorities"
      description="Leadership focus for the current operating cycle."
    >
      <div className="space-y-3">
        {viewModel.priorities.map((priority, index) => (
          <article key={priority.id} className="flex gap-3 rounded-lg border border-slate-200 p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-sm font-semibold text-slate-700">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-950">
                  {priority.title}
                </h3>
                <StatusBadge kind="priority" status={priority.priority} />
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {priority.rationale}
              </p>
            </div>
          </article>
        ))}
      </div>
    </SectionCard>
  </div>
);

export const RisksAndDecisionsSection = ({ viewModel }: CommandCenterSectionsProps) => (
  <div className="grid gap-6 xl:grid-cols-2">
    <SectionCard
      title="Top Risks"
      description="Highest-priority risks requiring monitoring or mitigation."
    >
      <div className="space-y-3">
        {viewModel.topRisks.map((risk) => (
          <article key={risk.id} className="rounded-lg border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 text-orange-500"
                  size={18}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">{risk.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {risk.description}
                  </p>
                </div>
              </div>
              <StatusBadge kind="health" status={risk.severity} />
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Mitigation: {risk.mitigation}
            </p>
          </article>
        ))}
      </div>
    </SectionCard>

    <SectionCard
      title="Decisions Required"
      description="Unresolved executive choices that should not disappear into chat or task comments."
    >
      <div className="space-y-3">
        {viewModel.decisionsRequired.map((decision) => (
          <article key={decision.id} className="rounded-lg border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <CalendarClock
                  className="mt-0.5 text-blue-600"
                  size={18}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">
                    {decision.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {decision.context}
                  </p>
                </div>
              </div>
              <StatusBadge kind="priority" status={decision.priority} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
              <span>Owner: {decision.owner}</span>
              {decision.dueDate ? <span>Due: {decision.dueDate}</span> : null}
              {decision.reviewDate ? <span>Review: {decision.reviewDate}</span> : null}
            </div>
          </article>
        ))}
      </div>
    </SectionCard>
  </div>
);

type SummaryTileProps = {
  label: string;
  value: string;
  icon?: ReactNode;
};

const SummaryTile = ({ label, value, icon }: SummaryTileProps) => (
  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
    <div className="flex items-center gap-2 text-slate-500">
      {icon}
      <p className="text-sm font-medium">{label}</p>
    </div>
    <p className="mt-3 text-xl font-semibold text-slate-950">{value}</p>
  </div>
);

type ProductSignalProps = {
  label: string;
  value: string;
};

const ProductSignal = ({ label, value }: ProductSignalProps) => (
  <div className="rounded-lg border border-slate-200 p-3">
    <p className="text-xs font-medium text-slate-500">{label}</p>
    <p className="mt-1 text-sm font-semibold leading-6 text-slate-950">{value}</p>
  </div>
);
