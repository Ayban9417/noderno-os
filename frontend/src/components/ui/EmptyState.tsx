type EmptyStateProps = {
  title: string;
  description: string;
};

export const EmptyState = ({ title, description }: EmptyStateProps) => (
  <section className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
    <h1 className="text-xl font-semibold text-slate-950">{title}</h1>
    <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600">
      {description}
    </p>
  </section>
);
