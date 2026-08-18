import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { EmptyState } from "../../../components/ui/EmptyState";
import { FieldInput, FieldSelect } from "../../../components/ui/FormControls";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SectionCard } from "../../../components/ui/SectionCard";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { useOrganization } from "../../../data/organization/useOrganization";
import { projectsRepository, type ProjectInput } from "../../../data/repositories/supabase";
import { formatCurrency, formatPercent } from "../../../lib/formatters/number";
import { calculateAverageProjectGrossMargin } from "../../../lib/metrics/projects";
import type { Project } from "../../../types/business";

const projectSchema = z.object({
  name: z.string().min(1, "Name is required."),
  clientName: z.string().optional(),
  projectType: z.enum(["website", "software", "automation", "client_iot", "internal", "other"]),
  status: z.enum(["planned", "active", "on_hold", "completed", "cancelled"]),
  startDate: z.string().optional(),
  targetEndDate: z.string().optional(),
  contractValue: z.coerce.number().min(0),
  estimatedDirectCost: z.coerce.number().min(0),
  actualDirectCost: z.coerce.number().min(0),
  riskState: z.enum(["normal", "at_risk", "critical"]),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

const defaultValues: ProjectFormValues = {
  name: "",
  clientName: "",
  projectType: "software",
  status: "planned",
  startDate: "",
  targetEndDate: "",
  contractValue: 0,
  estimatedDirectCost: 0,
  actualDirectCost: 0,
  riskState: "normal",
};

const ProjectsPage = () => {
  const { activeOrganizationId } = useOrganization();
  const [projects, setProjects] = useState<Project[]>([]);
  const [editing, setEditing] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const { register, handleSubmit, reset } = useForm<ProjectFormValues>({ defaultValues });

  const loadProjects = useCallback(async () => {
    if (!activeOrganizationId) return;
    setLoading(true);
    setError("");
    try {
      setProjects(await projectsRepository.list(activeOrganizationId));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load projects.");
    } finally {
      setLoading(false);
    }
  }, [activeOrganizationId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadProjects();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadProjects]);

  const startEdit = (project: Project) => {
    const projectType =
      project.type === "client-iot"
        ? "client_iot"
        : project.type === "service"
          ? "other"
          : project.type;

    setEditing(project);
    reset({
      name: project.name,
      clientName: project.clientName ?? "",
      projectType,
      status: project.status === "paused" || project.status === "at-risk" ? "on_hold" : project.status,
      startDate: project.startDate ?? "",
      targetEndDate: project.targetEndDate ?? "",
      contractValue: project.revenueBudget,
      estimatedDirectCost: project.directCostBudget,
      actualDirectCost: project.actualDirectCost ?? 0,
      riskState: project.riskState ?? "normal",
    });
  };

  const onSubmit = async (values: ProjectFormValues) => {
    if (!activeOrganizationId) return;
    const parsed = projectSchema.safeParse(values);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the project form.");
      return;
    }

    try {
      setFormError("");
      await projectsRepository.save(activeOrganizationId, parsed.data as ProjectInput, editing?.id);
      setEditing(null);
      reset(defaultValues);
      await loadProjects();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Could not save project.");
    }
  };

  return (
    <div>
      <PageHeader title="Projects" description="Minimal delivery records for operating visibility." />
      <div className="grid gap-6 px-5 py-6 lg:px-8 xl:grid-cols-[1fr_420px]">
        <SectionCard title="Project List" description="Live records from Supabase.">
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <Summary label="Active" value={String(projects.filter((p) => p.status === "active" || p.status === "at-risk").length)} />
            <Summary label="At Risk" value={String(projects.filter((p) => p.status === "at-risk").length)} />
            <Summary label="Avg Margin" value={formatPercent(calculateAverageProjectGrossMargin(projects))} />
          </div>
          {loading ? <p className="text-sm text-slate-600">Loading projects...</p> : null}
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {!loading && !error && projects.length === 0 ? (
            <EmptyState title="No projects yet" description="Add the first project to power delivery metrics." />
          ) : null}
          <div className="space-y-3">
            {projects.map((project) => (
              <article key={project.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950">{project.name}</h2>
                    <p className="mt-1 text-sm text-slate-600">{project.clientName || "Internal"}</p>
                  </div>
                  <button type="button" className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => startEdit(project)}>
                    Edit
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                  <span>{formatCurrency(project.revenueBudget)}</span>
                  <span>{project.type}</span>
                  <StatusBadge kind="priority" status={project.riskState === "critical" ? "urgent" : project.riskState === "at_risk" ? "high" : "medium"} label={project.riskState ?? "normal"} />
                </div>
              </article>
            ))}
          </div>
        </SectionCard>

        <SectionCard title={editing ? "Edit Project" : "Add Project"}>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <FieldInput label="Name" {...register("name")} />
            <FieldInput label="Client" {...register("clientName")} />
            <FieldSelect label="Project type" {...register("projectType")}>{["website", "software", "automation", "client_iot", "internal", "other"].map((value) => <option key={value} value={value}>{value}</option>)}</FieldSelect>
            <FieldSelect label="Status" {...register("status")}>{["planned", "active", "on_hold", "completed", "cancelled"].map((value) => <option key={value} value={value}>{value}</option>)}</FieldSelect>
            <FieldInput label="Start date" type="date" {...register("startDate")} />
            <FieldInput label="Target date" type="date" {...register("targetEndDate")} />
            <FieldInput label="Contract value" type="number" step="0.01" {...register("contractValue")} />
            <FieldInput label="Estimated direct cost" type="number" step="0.01" {...register("estimatedDirectCost")} />
            <FieldInput label="Actual direct cost" type="number" step="0.01" {...register("actualDirectCost")} />
            <FieldSelect label="Risk state" {...register("riskState")}>{["normal", "at_risk", "critical"].map((value) => <option key={value} value={value}>{value}</option>)}</FieldSelect>
            {formError ? <p className="text-sm text-red-700">{formError}</p> : null}
            <button className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              {editing ? "Save project" : "Add project"}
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

export default ProjectsPage;
