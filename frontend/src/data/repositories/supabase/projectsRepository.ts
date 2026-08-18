import { supabase } from "../../../services/supabase";
import type { ProjectRow } from "../../database/operationalRows";
import { projectRowToDomain } from "../../mappers/operationalMappers";

export type ProjectInput = {
  name: string;
  clientName?: string;
  projectType: ProjectRow["project_type"];
  status: ProjectRow["status"];
  startDate?: string;
  targetEndDate?: string;
  contractValue: number;
  estimatedDirectCost: number;
  actualDirectCost: number;
  riskState: NonNullable<ProjectRow["risk_state"]>;
};

const table = "projects";

export const projectsRepository = {
  async list(organizationId: string) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false });

    if (error) throw new Error("Could not load projects.");

    return ((data ?? []) as ProjectRow[]).map(projectRowToDomain);
  },

  async save(organizationId: string, input: ProjectInput, id?: string) {
    const payload = {
      organization_id: organizationId,
      name: input.name,
      client_name: input.clientName || null,
      project_type: input.projectType,
      status: input.status,
      start_date: input.startDate || null,
      target_end_date: input.targetEndDate || null,
      contract_value: input.contractValue,
      estimated_direct_cost: input.estimatedDirectCost,
      actual_direct_cost: input.actualDirectCost,
      risk_state: input.riskState,
    };

    const query = id
      ? supabase.from(table).update(payload).eq("id", id).eq("organization_id", organizationId)
      : supabase.from(table).insert(payload);
    const { error } = await query;

    if (error) throw new Error("Could not save project.");
  },
};
