import { z } from "zod";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { EmptyState } from "../../../components/ui/EmptyState";
import { FieldInput, FieldSelect, FieldTextarea } from "../../../components/ui/FormControls";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SectionCard } from "../../../components/ui/SectionCard";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { useOrganization } from "../../../data/organization/useOrganization";
import {
  opportunitiesRepository,
  type OpportunityInput,
} from "../../../data/repositories/supabase";
import { formatCurrency, formatPercent } from "../../../lib/formatters/number";
import { calculateWeightedPipeline } from "../../../lib/metrics/sales";
import type { Opportunity } from "../../../types/business";

const opportunitySchema = z.object({
  name: z.string().min(1, "Name is required."),
  clientName: z.string().optional(),
  value: z.coerce.number().min(0),
  probabilityPercent: z.coerce.number().min(0).max(100),
  stage: z.enum(["lead", "qualified", "proposal", "negotiation", "won", "lost"]),
  expectedCloseDate: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
});

type OpportunityFormValues = z.infer<typeof opportunitySchema>;

const defaultValues: OpportunityFormValues = {
  name: "",
  clientName: "",
  value: 0,
  probabilityPercent: 25,
  stage: "lead",
  expectedCloseDate: "",
  source: "",
  notes: "",
};

const SalesPage = () => {
  const { activeOrganizationId } = useOrganization();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [editing, setEditing] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const { register, handleSubmit, reset } = useForm<OpportunityFormValues>({
    defaultValues,
  });

  const loadOpportunities = useCallback(async () => {
    if (!activeOrganizationId) return;

    setLoading(true);
    setError("");

    try {
      setOpportunities(await opportunitiesRepository.list(activeOrganizationId));
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load opportunities."
      );
    } finally {
      setLoading(false);
    }
  }, [activeOrganizationId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadOpportunities();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadOpportunities]);

  const startEdit = (opportunity: Opportunity) => {
    setEditing(opportunity);
    reset({
      name: opportunity.title,
      clientName: opportunity.clientName ?? "",
      value: opportunity.value,
      probabilityPercent: Math.round(opportunity.probability * 100),
      stage: opportunity.stage,
      expectedCloseDate: opportunity.expectedCloseDate,
      source: opportunity.source ?? "",
      notes: opportunity.notes ?? "",
    });
  };

  const onSubmit = async (values: OpportunityFormValues) => {
    if (!activeOrganizationId) return;

    const parsed = opportunitySchema.safeParse(values);

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the opportunity form.");
      return;
    }

    const input: OpportunityInput = {
      name: parsed.data.name,
      clientName: parsed.data.clientName,
      value: parsed.data.value,
      probability: parsed.data.probabilityPercent / 100,
      stage: parsed.data.stage,
      expectedCloseDate: parsed.data.expectedCloseDate,
      source: parsed.data.source,
      notes: parsed.data.notes,
    };

    try {
      setFormError("");
      await opportunitiesRepository.save(activeOrganizationId, input, editing?.id);
      setEditing(null);
      reset(defaultValues);
      await loadOpportunities();
    } catch (saveError) {
      setFormError(
        saveError instanceof Error ? saveError.message : "Could not save opportunity."
      );
    }
  };

  const weightedPipeline = calculateWeightedPipeline(opportunities);

  return (
    <div>
      <PageHeader
        title="Sales"
        description="Lightweight opportunity tracking for the Noderno cash engine."
      />
      <div className="grid gap-6 px-5 py-6 lg:px-8 xl:grid-cols-[1fr_420px]">
        <SectionCard title="Opportunity List" description="Live records from Supabase.">
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Summary label="Open Opportunities" value={String(opportunities.length)} />
            <Summary label="Weighted Pipeline" value={formatCurrency(weightedPipeline)} />
          </div>
          {loading ? <p className="text-sm text-slate-600">Loading opportunities...</p> : null}
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {!loading && !error && opportunities.length === 0 ? (
            <EmptyState
              title="No opportunities yet"
              description="Add the first sales opportunity to start powering pipeline metrics."
            />
          ) : null}
          <div className="space-y-3">
            {opportunities.map((opportunity) => (
              <article key={opportunity.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950">
                      {opportunity.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {opportunity.clientName || "No client recorded"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    onClick={() => startEdit(opportunity)}
                  >
                    Edit
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                  <span>{formatCurrency(opportunity.value)}</span>
                  <span>{formatPercent(opportunity.probability)}</span>
                  <StatusBadge kind="priority" status={opportunity.stage === "won" ? "high" : "medium"} label={opportunity.stage} />
                </div>
              </article>
            ))}
          </div>
        </SectionCard>

        <SectionCard title={editing ? "Edit Opportunity" : "Add Opportunity"}>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <FieldInput label="Name" {...register("name")} />
            <FieldInput label="Client name" {...register("clientName")} />
            <FieldInput label="Value" type="number" step="0.01" {...register("value")} />
            <FieldInput
              label="Probability (%)"
              type="number"
              min="0"
              max="100"
              step="1"
              {...register("probabilityPercent")}
            />
            <FieldSelect label="Stage" {...register("stage")}>
              {["lead", "qualified", "proposal", "negotiation", "won", "lost"].map((stage) => (
                <option key={stage} value={stage}>{stage}</option>
              ))}
            </FieldSelect>
            <FieldInput label="Expected close date" type="date" {...register("expectedCloseDate")} />
            <FieldInput label="Source" {...register("source")} />
            <FieldTextarea label="Notes" rows={3} {...register("notes")} />
            {formError ? <p className="text-sm text-red-700">{formError}</p> : null}
            <button className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              {editing ? "Save opportunity" : "Add opportunity"}
            </button>
          </form>
        </SectionCard>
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

export default SalesPage;
