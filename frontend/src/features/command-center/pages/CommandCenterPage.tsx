import { PageHeader } from "../../../components/ui/PageHeader";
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

const viewModel = buildCommandCenterViewModel();

const CommandCenterPage = () => {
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
