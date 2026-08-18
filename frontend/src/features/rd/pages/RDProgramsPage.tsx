import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { EmptyState } from "../../../components/ui/EmptyState";
import { FieldInput, FieldSelect, FieldTextarea } from "../../../components/ui/FormControls";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SectionCard } from "../../../components/ui/SectionCard";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { useOrganization } from "../../../data/organization/useOrganization";
import { rdRepository, type RDProgramInput } from "../../../data/repositories/supabase";
import { formatCurrency } from "../../../lib/formatters/number";
import type { RDProgram } from "../../../types/business";

const programSchema = z.object({
  name: z.string().min(1, "Program name is required."),
  description: z.string().optional(),
  status: z.enum(["planned", "active", "paused", "completed", "cancelled"]),
  budget: z.coerce.number().min(0),
  startDate: z.string().optional(),
  targetEndDate: z.string().optional(),
});

type ProgramFormValues = z.infer<typeof programSchema>;

const defaultValues: ProgramFormValues = {
  name: "",
  description: "",
  status: "planned",
  budget: 0,
  startDate: "",
  targetEndDate: "",
};

const RDProgramsPage = () => {
  const { activeOrganizationId } = useOrganization();
  const [programs, setPrograms] = useState<RDProgram[]>([]);
  const [editing, setEditing] = useState<RDProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const { register, handleSubmit, reset } = useForm<ProgramFormValues>({ defaultValues });

  const loadPrograms = useCallback(async () => {
    if (!activeOrganizationId) return;

    setLoading(true);
    setError("");

    try {
      setPrograms(await rdRepository.listPrograms(activeOrganizationId));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load R&D programs.");
    } finally {
      setLoading(false);
    }
  }, [activeOrganizationId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadPrograms();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadPrograms]);

  const startEdit = (program: RDProgram) => {
    setEditing(program);
    reset({
      name: program.title,
      description: program.description ?? "",
      status: program.status,
      budget: program.budget ?? 0,
      startDate: program.startDate ?? "",
      targetEndDate: program.targetEndDate ?? "",
    });
  };

  const submitProgram = async (values: ProgramFormValues) => {
    if (!activeOrganizationId) return;

    const parsed = programSchema.safeParse(values);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the R&D program form.");
      return;
    }

    try {
      setFormError("");
      await rdRepository.saveProgram(activeOrganizationId, parsed.data as RDProgramInput, editing?.id);
      setEditing(null);
      reset(defaultValues);
      await loadPrograms();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Could not save R&D program.");
    }
  };

  return (
    <div>
      <PageHeader title="R&D Lab" description="Track programs that move Noderno toward productized technology." />
      <div className="grid gap-6 px-5 py-6 lg:px-8 xl:grid-cols-[1fr_420px]">
        <SectionCard title="R&D Programs" description="Live records from Supabase.">
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Summary label="Active Programs" value={String(programs.filter((program) => program.status === "active").length)} />
            <Summary label="Planned Budget" value={formatCurrency(programs.reduce((total, program) => total + (program.budget ?? 0), 0))} />
          </div>
          {loading ? <p className="text-sm text-slate-600">Loading R&D programs...</p> : null}
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {!loading && !error && programs.length === 0 ? (
            <EmptyState title="No R&D programs yet" description="Add a program to begin tracking future product investment." />
          ) : null}
          <div className="space-y-3">
            {programs.map((program) => (
              <article key={program.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950">{program.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{program.description || "No description recorded"}</p>
                  </div>
                  <button type="button" className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => startEdit(program)}>
                    Edit
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                  <StatusBadge kind="priority" status={program.status === "active" ? "high" : "medium"} label={program.status} />
                  <span>{formatCurrency(program.budget ?? 0)}</span>
                  <span>{program.targetEndDate || "No target date"}</span>
                </div>
              </article>
            ))}
          </div>
        </SectionCard>

        <SectionCard title={editing ? "Edit R&D Program" : "Add R&D Program"}>
          <form className="space-y-4" onSubmit={handleSubmit(submitProgram)}>
            <FieldInput label="Name" {...register("name")} />
            <FieldTextarea label="Description" rows={3} {...register("description")} />
            <FieldSelect label="Status" {...register("status")}>
              {["planned", "active", "paused", "completed", "cancelled"].map((status) => <option key={status} value={status}>{status}</option>)}
            </FieldSelect>
            <FieldInput label="Budget" type="number" step="0.01" {...register("budget")} />
            <FieldInput label="Start date" type="date" {...register("startDate")} />
            <FieldInput label="Target date" type="date" {...register("targetEndDate")} />
            {formError ? <p className="text-sm text-red-700">{formError}</p> : null}
            <button className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              {editing ? "Save program" : "Add program"}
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

export default RDProgramsPage;
