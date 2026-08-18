import { supabase } from "../../../services/supabase";
import type { RDProgramRow } from "../../database/operationalRows";
import { rdProgramRowToDomain } from "../../mappers/operationalMappers";

export type RDProgramInput = {
  name: string;
  description?: string;
  status: RDProgramRow["status"];
  budget: number;
  startDate?: string;
  targetEndDate?: string;
};

export const rdRepository = {
  async listPrograms(organizationId: string) {
    const { data, error } = await supabase
      .from("rd_programs")
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false });

    if (error) throw new Error("Could not load R&D programs.");

    return ((data ?? []) as RDProgramRow[]).map(rdProgramRowToDomain);
  },

  async saveProgram(organizationId: string, input: RDProgramInput, id?: string) {
    const payload = {
      organization_id: organizationId,
      name: input.name,
      description: input.description || null,
      status: input.status,
      budget: input.budget,
      start_date: input.startDate || null,
      target_end_date: input.targetEndDate || null,
    };

    const query = id
      ? supabase.from("rd_programs").update(payload).eq("id", id).eq("organization_id", organizationId)
      : supabase.from("rd_programs").insert(payload);
    const { error } = await query;

    if (error) throw new Error("Could not save R&D program.");
  },
};
