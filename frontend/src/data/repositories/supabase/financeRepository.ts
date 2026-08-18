import { supabase } from "../../../services/supabase";
import type { ExpenseRow, RevenueRecordRow } from "../../database/operationalRows";
import {
  expenseRowToDomain,
  revenueRecordRowToDomain,
} from "../../mappers/operationalMappers";

export type RevenueInput = {
  description?: string;
  category: RevenueRecordRow["category"];
  amount: number;
  recognizedDate: string;
  directCost: number;
  projectId?: string;
};

export type ExpenseInput = {
  description: string;
  category: ExpenseRow["category"];
  amount: number;
  expenseDate: string;
  projectId?: string;
  rdProgramId?: string;
};

export const financeRepository = {
  async listRevenue(organizationId: string) {
    const { data, error } = await supabase
      .from("revenue_records")
      .select("*")
      .eq("organization_id", organizationId)
      .order("recognized_date", { ascending: false });

    if (error) throw new Error("Could not load revenue records.");

    return ((data ?? []) as RevenueRecordRow[]).map(revenueRecordRowToDomain);
  },

  async listExpenses(organizationId: string) {
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("organization_id", organizationId)
      .order("expense_date", { ascending: false });

    if (error) throw new Error("Could not load expenses.");

    return ((data ?? []) as ExpenseRow[]).map(expenseRowToDomain);
  },

  async saveRevenue(organizationId: string, input: RevenueInput, id?: string) {
    const payload = {
      organization_id: organizationId,
      project_id: input.projectId || null,
      description: input.description || null,
      category: input.category,
      amount: input.amount,
      recognized_date: input.recognizedDate,
      direct_cost: input.directCost,
    };

    const query = id
      ? supabase
          .from("revenue_records")
          .update(payload)
          .eq("id", id)
          .eq("organization_id", organizationId)
      : supabase.from("revenue_records").insert(payload);
    const { error } = await query;

    if (error) throw new Error("Could not save revenue record.");
  },

  async saveExpense(organizationId: string, input: ExpenseInput, id?: string) {
    const payload = {
      organization_id: organizationId,
      project_id: input.projectId || null,
      rd_program_id: input.rdProgramId || null,
      description: input.description,
      category: input.category,
      amount: input.amount,
      expense_date: input.expenseDate,
    };

    const query = id
      ? supabase.from("expenses").update(payload).eq("id", id).eq("organization_id", organizationId)
      : supabase.from("expenses").insert(payload);
    const { error } = await query;

    if (error) throw new Error("Could not save expense.");
  },

  async getCashBalance() {
    return null;
  },
};
