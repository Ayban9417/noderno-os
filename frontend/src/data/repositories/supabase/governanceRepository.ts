import { supabase } from "../../../services/supabase";
import type { DecisionRow, RiskRow } from "../../database/operationalRows";
import { decisionRowToDomain, riskRowToDomain } from "../../mappers/operationalMappers";

export type RiskInput = {
  title: string;
  description?: string;
  probability: number;
  impact: number;
  status: RiskRow["status"];
  mitigation?: string;
  trigger?: string;
  reviewDate?: string;
};

export type DecisionInput = {
  title: string;
  context?: string;
  status: DecisionRow["status"];
  decisionDueDate?: string;
  finalDecision?: string;
  rationale?: string;
  reviewDate?: string;
};

export const governanceRepository = {
  async listRisks(organizationId: string) {
    const { data, error } = await supabase
      .from("risks")
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false });

    if (error) throw new Error("Could not load risks.");

    return ((data ?? []) as RiskRow[]).map(riskRowToDomain);
  },

  async saveRisk(organizationId: string, input: RiskInput, id?: string) {
    const payload = {
      organization_id: organizationId,
      title: input.title,
      description: input.description || null,
      probability: input.probability,
      impact: input.impact,
      status: input.status,
      mitigation: input.mitigation || null,
      trigger: input.trigger || null,
      review_date: input.reviewDate || null,
    };

    const query = id
      ? supabase.from("risks").update(payload).eq("id", id).eq("organization_id", organizationId)
      : supabase.from("risks").insert(payload);
    const { error } = await query;

    if (error) throw new Error("Could not save risk.");
  },

  async listDecisions(organizationId: string) {
    const { data, error } = await supabase
      .from("decisions")
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false });

    if (error) throw new Error("Could not load decisions.");

    return ((data ?? []) as DecisionRow[]).map(decisionRowToDomain);
  },

  async saveDecision(organizationId: string, input: DecisionInput, id?: string) {
    const payload = {
      organization_id: organizationId,
      title: input.title,
      context: input.context || null,
      status: input.status,
      decision_due_date: input.decisionDueDate || null,
      final_decision: input.finalDecision || null,
      rationale: input.rationale || null,
      review_date: input.reviewDate || null,
      decided_at: input.status === "decided" ? new Date().toISOString() : null,
    };

    const query = id
      ? supabase.from("decisions").update(payload).eq("id", id).eq("organization_id", organizationId)
      : supabase.from("decisions").insert(payload);
    const { error } = await query;

    if (error) throw new Error("Could not save decision.");
  },
};
