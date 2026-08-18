import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { EmptyState } from "../../../components/ui/EmptyState";
import { FieldInput, FieldSelect, FieldTextarea } from "../../../components/ui/FormControls";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SectionCard } from "../../../components/ui/SectionCard";
import { useOrganization } from "../../../data/organization/useOrganization";
import {
  financeRepository,
  type ExpenseInput,
  type RevenueInput,
} from "../../../data/repositories/supabase";
import { formatCurrency, formatPercent } from "../../../lib/formatters/number";
import {
  calculateGrossMargin,
  sumExpenses,
  sumRevenue,
  sumRevenueDirectCosts,
} from "../../../lib/metrics/financial";
import type { Expense, RevenueRecord } from "../../../types/business";

const revenueCategories = [
  "web",
  "software",
  "automation",
  "iot",
  "aiot",
  "product",
  "maintenance",
  "consulting",
  "other",
] as const;

const expenseCategories = [
  "direct_delivery",
  "rd",
  "sales_marketing",
  "payroll",
  "software_tools",
  "cloud",
  "hardware",
  "legal_admin",
  "other",
] as const;

const revenueSchema = z.object({
  description: z.string().optional(),
  category: z.enum(revenueCategories),
  amount: z.coerce.number().min(0),
  recognizedDate: z.string().min(1, "Revenue date is required."),
  directCost: z.coerce.number().min(0),
});

const expenseSchema = z.object({
  description: z.string().min(1, "Description is required."),
  category: z.enum(expenseCategories),
  amount: z.coerce.number().min(0),
  expenseDate: z.string().min(1, "Expense date is required."),
});

type RevenueFormValues = z.infer<typeof revenueSchema>;
type ExpenseFormValues = z.infer<typeof expenseSchema>;

const today = new Date().toISOString().slice(0, 10);

const revenueDefaultValues: RevenueFormValues = {
  description: "",
  category: "software",
  amount: 0,
  recognizedDate: today,
  directCost: 0,
};

const expenseDefaultValues: ExpenseFormValues = {
  description: "",
  category: "software_tools",
  amount: 0,
  expenseDate: today,
};

const FinancePage = () => {
  const { activeOrganizationId } = useOrganization();
  const [revenueRecords, setRevenueRecords] = useState<RevenueRecord[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [editingRevenue, setEditingRevenue] = useState<RevenueRecord | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const revenueForm = useForm<RevenueFormValues>({ defaultValues: revenueDefaultValues });
  const expenseForm = useForm<ExpenseFormValues>({ defaultValues: expenseDefaultValues });

  const loadFinance = useCallback(async () => {
    if (!activeOrganizationId) return;

    setLoading(true);
    setError("");

    try {
      const [loadedRevenue, loadedExpenses] = await Promise.all([
        financeRepository.listRevenue(activeOrganizationId),
        financeRepository.listExpenses(activeOrganizationId),
      ]);
      setRevenueRecords(loadedRevenue);
      setExpenses(loadedExpenses);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load finance records.");
    } finally {
      setLoading(false);
    }
  }, [activeOrganizationId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadFinance();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadFinance]);

  const submitRevenue = async (values: RevenueFormValues) => {
    if (!activeOrganizationId) return;

    const parsed = revenueSchema.safeParse(values);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the revenue form.");
      return;
    }

    try {
      setFormError("");
      await financeRepository.saveRevenue(
        activeOrganizationId,
        parsed.data as RevenueInput,
        editingRevenue?.id
      );
      setEditingRevenue(null);
      revenueForm.reset(revenueDefaultValues);
      await loadFinance();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Could not save revenue.");
    }
  };

  const submitExpense = async (values: ExpenseFormValues) => {
    if (!activeOrganizationId) return;

    const parsed = expenseSchema.safeParse(values);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the expense form.");
      return;
    }

    try {
      setFormError("");
      await financeRepository.saveExpense(
        activeOrganizationId,
        parsed.data as ExpenseInput,
        editingExpense?.id
      );
      setEditingExpense(null);
      expenseForm.reset(expenseDefaultValues);
      await loadFinance();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Could not save expense.");
    }
  };

  const startRevenueEdit = (record: RevenueRecord) => {
    setEditingRevenue(record);
    revenueForm.reset({
      description: record.description,
      category: record.category as RevenueFormValues["category"],
      amount: record.amount,
      recognizedDate: record.date,
      directCost: record.directCost ?? 0,
    });
  };

  const startExpenseEdit = (expense: Expense) => {
    setEditingExpense(expense);
    expenseForm.reset({
      description: expense.description,
      category: expense.category as ExpenseFormValues["category"],
      amount: expense.amount,
      expenseDate: expense.date,
    });
  };

  const revenueTotal = sumRevenue(revenueRecords);
  const revenueDirectCosts = sumRevenueDirectCosts(revenueRecords);
  const expenseTotal = sumExpenses(expenses);

  return (
    <div>
      <PageHeader title="Finance" description="Recognized revenue, direct cost and expense records." />
      <div className="grid gap-6 px-5 py-6 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <SectionCard title="Financial Summary" description="Live records from Supabase.">
            <div className="grid gap-3 md:grid-cols-3">
              <Summary label="Revenue" value={formatCurrency(revenueTotal)} />
              <Summary label="Expenses" value={formatCurrency(expenseTotal)} />
              <Summary
                label="Gross Margin"
                value={formatPercent(calculateGrossMargin(revenueTotal, revenueDirectCosts))}
              />
            </div>
          </SectionCard>

          <SectionCard title="Revenue Records">
            {loading ? <p className="text-sm text-slate-600">Loading finance records...</p> : null}
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            {!loading && !error && revenueRecords.length === 0 ? (
              <EmptyState title="No revenue yet" description="Add recognized revenue to power live financial metrics." />
            ) : null}
            <div className="space-y-3">
              {revenueRecords.map((record) => (
                <article key={record.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-950">{record.description}</h2>
                      <p className="mt-1 text-sm text-slate-600">{record.date} · {record.category}</p>
                    </div>
                    <button type="button" className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => startRevenueEdit(record)}>
                      Edit
                    </button>
                  </div>
                  <p className="mt-3 text-lg font-semibold text-slate-950">{formatCurrency(record.amount)}</p>
                </article>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Expense Records">
            {!loading && !error && expenses.length === 0 ? (
              <EmptyState title="No expenses yet" description="Add operating or delivery spend to complete the financial picture." />
            ) : null}
            <div className="space-y-3">
              {expenses.map((expense) => (
                <article key={expense.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-950">{expense.description}</h2>
                      <p className="mt-1 text-sm text-slate-600">{expense.date} · {expense.category}</p>
                    </div>
                    <button type="button" className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => startExpenseEdit(expense)}>
                      Edit
                    </button>
                  </div>
                  <p className="mt-3 text-lg font-semibold text-slate-950">{formatCurrency(expense.amount)}</p>
                </article>
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title={editingRevenue ? "Edit Revenue" : "Add Revenue"}>
            <form className="space-y-4" onSubmit={revenueForm.handleSubmit(submitRevenue)}>
              <FieldTextarea label="Description" rows={3} {...revenueForm.register("description")} />
              <FieldSelect label="Category" {...revenueForm.register("category")}>
                {revenueCategories.map((category) => <option key={category} value={category}>{category}</option>)}
              </FieldSelect>
              <FieldInput label="Amount" type="number" step="0.01" {...revenueForm.register("amount")} />
              <FieldInput label="Direct cost" type="number" step="0.01" {...revenueForm.register("directCost")} />
              <FieldInput label="Recognized date" type="date" {...revenueForm.register("recognizedDate")} />
              <button className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                {editingRevenue ? "Save revenue" : "Add revenue"}
              </button>
            </form>
          </SectionCard>

          <SectionCard title={editingExpense ? "Edit Expense" : "Add Expense"}>
            <form className="space-y-4" onSubmit={expenseForm.handleSubmit(submitExpense)}>
              <FieldInput label="Description" {...expenseForm.register("description")} />
              <FieldSelect label="Category" {...expenseForm.register("category")}>
                {expenseCategories.map((category) => <option key={category} value={category}>{category}</option>)}
              </FieldSelect>
              <FieldInput label="Amount" type="number" step="0.01" {...expenseForm.register("amount")} />
              <FieldInput label="Expense date" type="date" {...expenseForm.register("expenseDate")} />
              {formError ? <p className="text-sm text-red-700">{formError}</p> : null}
              <button className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                {editingExpense ? "Save expense" : "Add expense"}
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

export default FinancePage;
