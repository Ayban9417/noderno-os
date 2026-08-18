import { useEffect, useState } from "react";

import { PageHeader } from "../../../components/ui/PageHeader";
import { useOrganization } from "../../../data/organization/useOrganization";
import {
  financeRepository,
  governanceRepository,
  opportunitiesRepository,
  projectsRepository,
  rdRepository,
} from "../../../data/repositories/supabase";
import type {
  Decision,
  Expense,
  Opportunity,
  Project,
  RDProgram,
  RevenueRecord,
  Risk,
} from "../../../types/business";
import {
  CompanyHealthSection,
  DemoDataNotice,
  ExecutiveKpiStrip,
  RDAndSafetySection,
  RisksAndDecisionsSection,
  SalesAndDeliverySection,
  StrategyAndPrioritiesSection,
} from "../components/CommandCenterSections";
import { buildCommandCenterViewModel } from "../domain/commandCenterViewModel";

type LiveCommandCenterData = {
  revenueRecords: RevenueRecord[];
  expenses: Expense[];
  opportunities: Opportunity[];
  projects: Project[];
  rdPrograms: RDProgram[];
  risks: Risk[];
  decisions: Decision[];
};

const emptyLiveCommandCenterData: LiveCommandCenterData = {
  revenueRecords: [],
  expenses: [],
  opportunities: [],
  projects: [],
  rdPrograms: [],
  risks: [],
  decisions: [],
};

const CommandCenterPage = () => {
  const { activeOrganizationId } = useOrganization();
  const [data, setData] = useState<LiveCommandCenterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      if (!activeOrganizationId) return;

      setLoading(true);
      setError("");

      try {
        const [
          revenueRecords,
          expenses,
          opportunities,
          projects,
          rdPrograms,
          risks,
          decisions,
        ] = await Promise.all([
          financeRepository.listRevenue(activeOrganizationId),
          financeRepository.listExpenses(activeOrganizationId),
          opportunitiesRepository.list(activeOrganizationId),
          projectsRepository.list(activeOrganizationId),
          rdRepository.listPrograms(activeOrganizationId),
          governanceRepository.listRisks(activeOrganizationId),
          governanceRepository.listDecisions(activeOrganizationId),
        ]);

        setData({
          revenueRecords,
          expenses,
          opportunities,
          projects,
          rdPrograms,
          risks,
          decisions,
        });
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load live Command Center data."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, [activeOrganizationId]);

  const liveData = data ?? emptyLiveCommandCenterData;
  const viewModel = buildCommandCenterViewModel({
    live: true,
    cashBalance: null,
    ...liveData,
  });

  return (
    <div>
      <PageHeader
        title="Executive Command Center"
        description="Company performance, strategic progress and operating health."
      >
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-slate-600">
            Reporting period
          </span>
          <select
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-950 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            defaultValue={viewModel.reportingPeriod.label}
          >
            <option value={viewModel.reportingPeriod.label}>
              {viewModel.reportingPeriod.label}
            </option>
            <option value="mtd">MTD</option>
            <option value="quarter">Quarter</option>
            <option value="ytd">YTD</option>
            <option value="custom">Custom</option>
          </select>
        </label>
      </PageHeader>

      <div className="space-y-6 px-5 py-6 lg:px-8">
        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            Loading live operational records...
          </div>
        ) : null}
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {error} Live operational metrics are unavailable until Supabase responds.
          </div>
        ) : null}
        <DemoDataNotice viewModel={viewModel} />
        <ExecutiveKpiStrip viewModel={viewModel} />
        <CompanyHealthSection viewModel={viewModel} />
        <SalesAndDeliverySection viewModel={viewModel} />
        <RDAndSafetySection viewModel={viewModel} />
        <StrategyAndPrioritiesSection viewModel={viewModel} />
        <RisksAndDecisionsSection viewModel={viewModel} />
      </div>
    </div>
  );
};

export default CommandCenterPage;
