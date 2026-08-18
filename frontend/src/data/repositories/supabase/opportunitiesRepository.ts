import { supabase } from "../../../services/supabase";
import { opportunityRowToDomain } from "../../mappers/operationalMappers";
import type { OpportunityRow } from "../../database/operationalRows";

export type OpportunityInput = {
  name: string;
  clientName?: string;
  value: number;
  probability: number;
  stage: OpportunityRow["stage"];
  expectedCloseDate?: string;
  source?: string;
  notes?: string;
};

const table = "opportunities";

export const opportunitiesRepository = {
  async list(organizationId: string) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false });

    if (error) throw new Error("Could not load opportunities.");

    return ((data ?? []) as OpportunityRow[]).map(opportunityRowToDomain);
  },

  async save(organizationId: string, input: OpportunityInput, id?: string) {
    const payload = {
      organization_id: organizationId,
      name: input.name,
      client_name: input.clientName || null,
      value: input.value,
      probability: input.probability,
      stage: input.stage,
      status: input.stage === "won" ? "won" : input.stage === "lost" ? "lost" : "open",
      expected_close_date: input.expectedCloseDate || null,
      source: input.source || null,
      notes: input.notes || null,
    };

    const query = id
      ? supabase.from(table).update(payload).eq("id", id).eq("organization_id", organizationId)
      : supabase.from(table).insert(payload);
    const { error } = await query;

    if (error) throw new Error("Could not save opportunity.");
  },
};
