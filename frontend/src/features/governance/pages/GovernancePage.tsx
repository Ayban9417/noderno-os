import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { EmptyState } from "../../../components/ui/EmptyState";
import { FieldInput, FieldSelect, FieldTextarea } from "../../../components/ui/FormControls";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SectionCard } from "../../../components/ui/SectionCard";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { useOrganization } from "../../../data/organization/useOrganization";
import {
  governanceRepository,
  type DecisionInput,
  type RiskInput,
} from "../../../data/repositories/supabase";
import type { Decision, Risk } from "../../../types/business";

const riskSchema = z.object({
  title: z.string().min(1, "Risk title is required."),
  description: z.string().optional(),
  probability: z.coerce.number().int().min(1).max(5),
  impact: z.coerce.number().int().min(1).max(5),
  status: z.enum(["open", "monitoring", "mitigating", "closed", "archived"]),
  mitigation: z.string().optional(),
  trigger: z.string().optional(),
  reviewDate: z.string().optional(),
});

const decisionSchema = z.object({
  title: z.string().min(1, "Decision title is required."),
  context: z.string().optional(),
  status: z.enum(["open", "decided", "deferred", "cancelled"]),
  decisionDueDate: z.string().optional(),
  finalDecision: z.string().optional(),
  rationale: z.string().optional(),
  reviewDate: z.string().optional(),
});

type RiskFormValues = z.infer<typeof riskSchema>;
type DecisionFormValues = z.infer<typeof decisionSchema>;

const riskDefaultValues: RiskFormValues = {
  title: "",
  description: "",
  probability: 3,
  impact: 3,
  status: "open",
  mitigation: "",
  trigger: "",
  reviewDate: "",
};

const decisionDefaultValues: DecisionFormValues = {
  title: "",
  context: "",
  status: "open",
  decisionDueDate: "",
  finalDecision: "",
  rationale: "",
  reviewDate: "",
};

const riskLevelToScore = (level: Risk["probability"] | Risk["impact"]) => {
  if (level === "high") return 5;
  if (level === "medium") return 3;
  return 1;
};

const GovernancePage = () => {
  const { activeOrganizationId } = useOrganization();
  const [risks, setRisks] = useState<Risk[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [editingRisk, setEditingRisk] = useState<Risk | null>(null);
  const [editingDecision, setEditingDecision] = useState<Decision | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const riskForm = useForm<RiskFormValues>({ defaultValues: riskDefaultValues });
  const decisionForm = useForm<DecisionFormValues>({ defaultValues: decisionDefaultValues });

  const loadGovernance = useCallback(async () => {
    if (!activeOrganizationId) return;

    setLoading(true);
    setError("");

    try {
      const [loadedRisks, loadedDecisions] = await Promise.all([
        governanceRepository.listRisks(activeOrganizationId),
        governanceRepository.listDecisions(activeOrganizationId),
      ]);
      setRisks(loadedRisks);
      setDecisions(loadedDecisions);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load risks and decisions.");
    } finally {
      setLoading(false);
    }
  }, [activeOrganizationId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadGovernance();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadGovernance]);

  const submitRisk = async (values: RiskFormValues) => {
    if (!activeOrganizationId) return;

    const parsed = riskSchema.safeParse(values);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the risk form.");
      return;
    }

    try {
      setFormError("");
      await governanceRepository.saveRisk(
        activeOrganizationId,
        parsed.data as RiskInput,
        editingRisk?.id
      );
      setEditingRisk(null);
      riskForm.reset(riskDefaultValues);
      await loadGovernance();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Could not save risk.");
    }
  };

  const submitDecision = async (values: DecisionFormValues) => {
    if (!activeOrganizationId) return;

    const parsed = decisionSchema.safeParse(values);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the decision form.");
      return;
    }

    try {
      setFormError("");
      await governanceRepository.saveDecision(
        activeOrganizationId,
        parsed.data as DecisionInput,
        editingDecision?.id
      );
      setEditingDecision(null);
      decisionForm.reset(decisionDefaultValues);
      await loadGovernance();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Could not save decision.");
    }
  };

  const startRiskEdit = (risk: Risk) => {
    setEditingRisk(risk);
    riskForm.reset({
      title: risk.title,
      description: risk.description,
      probability: riskLevelToScore(risk.probability),
      impact: riskLevelToScore(risk.impact),
      status: risk.status,
      mitigation: risk.mitigation,
      trigger: risk.trigger,
      reviewDate: risk.reviewDate ?? "",
    });
  };

  const startDecisionEdit = (decision: Decision) => {
    setEditingDecision(decision);
    decisionForm.reset({
      title: decision.title,
      context: decision.context,
      status: decision.status,
      decisionDueDate: decision.dueDate ?? "",
      finalDecision: decision.finalDecision ?? "",
      rationale: decision.rationale ?? "",
      reviewDate: decision.reviewDate ?? "",
    });
  };

  return (
    <div>
      <PageHeader title="Risks & Decisions" description="Operational risk register and executive decision log." />
      <div className="grid gap-6 px-5 py-6 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <SectionCard title="Risk Register" description="Live records from Supabase.">
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              <Summary label="Open Risks" value={String(risks.filter((risk) => risk.status !== "closed").length)} />
              <Summary label="Critical Risks" value={String(risks.filter((risk) => risk.severity === "critical").length)} />
            </div>
            {loading ? <p className="text-sm text-slate-600">Loading governance records...</p> : null}
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            {!loading && !error && risks.length === 0 ? (
              <EmptyState title="No risks yet" description="Add the first risk to make operating exposure visible." />
            ) : null}
            <div className="space-y-3">
              {risks.map((risk) => (
                <article key={risk.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-950">{risk.title}</h2>
                      <p className="mt-1 text-sm text-slate-600">{risk.description || "No description recorded"}</p>
                    </div>
                    <button type="button" className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => startRiskEdit(risk)}>
                      Edit
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                    <StatusBadge kind="health" status={risk.severity} />
                    <span>{risk.status}</span>
                    <span>{risk.reviewDate || "No review date"}</span>
                  </div>
                </article>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Decision Log">
            {!loading && !error && decisions.length === 0 ? (
              <EmptyState title="No decisions yet" description="Record open, deferred and decided executive choices." />
            ) : null}
            <div className="space-y-3">
              {decisions.map((decision) => (
                <article key={decision.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-950">{decision.title}</h2>
                      <p className="mt-1 text-sm text-slate-600">{decision.context || "No context recorded"}</p>
                    </div>
                    <button type="button" className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => startDecisionEdit(decision)}>
                      Edit
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                    <StatusBadge kind="priority" status={decision.priority} />
                    <span>{decision.status}</span>
                    <span>{decision.dueDate || "No due date"}</span>
                  </div>
                </article>
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title={editingRisk ? "Edit Risk" : "Add Risk"}>
            <form className="space-y-4" onSubmit={riskForm.handleSubmit(submitRisk)}>
              <FieldInput label="Title" {...riskForm.register("title")} />
              <FieldTextarea label="Description" rows={3} {...riskForm.register("description")} />
              <FieldInput label="Probability (1-5)" type="number" min="1" max="5" step="1" {...riskForm.register("probability")} />
              <FieldInput label="Impact (1-5)" type="number" min="1" max="5" step="1" {...riskForm.register("impact")} />
              <FieldSelect label="Status" {...riskForm.register("status")}>
                {["open", "monitoring", "mitigating", "closed", "archived"].map((status) => <option key={status} value={status}>{status}</option>)}
              </FieldSelect>
              <FieldTextarea label="Mitigation" rows={3} {...riskForm.register("mitigation")} />
              <FieldInput label="Trigger" {...riskForm.register("trigger")} />
              <FieldInput label="Review date" type="date" {...riskForm.register("reviewDate")} />
              <button className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                {editingRisk ? "Save risk" : "Add risk"}
              </button>
            </form>
          </SectionCard>

          <SectionCard title={editingDecision ? "Edit Decision" : "Add Decision"}>
            <form className="space-y-4" onSubmit={decisionForm.handleSubmit(submitDecision)}>
              <FieldInput label="Title" {...decisionForm.register("title")} />
              <FieldTextarea label="Context" rows={3} {...decisionForm.register("context")} />
              <FieldSelect label="Status" {...decisionForm.register("status")}>
                {["open", "decided", "deferred", "cancelled"].map((status) => <option key={status} value={status}>{status}</option>)}
              </FieldSelect>
              <FieldInput label="Decision due date" type="date" {...decisionForm.register("decisionDueDate")} />
              <FieldTextarea label="Final decision" rows={3} {...decisionForm.register("finalDecision")} />
              <FieldTextarea label="Rationale" rows={3} {...decisionForm.register("rationale")} />
              <FieldInput label="Review date" type="date" {...decisionForm.register("reviewDate")} />
              {formError ? <p className="text-sm text-red-700">{formError}</p> : null}
              <button className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                {editingDecision ? "Save decision" : "Add decision"}
              </button>
            </form>
          </SectionCard>
        </div>
      </div>
    </div>
  );
};

const Summary = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="mt-2 text-xl font-semibold text-slate-950">{value}</p>
  </div>
);

export default GovernancePage;
