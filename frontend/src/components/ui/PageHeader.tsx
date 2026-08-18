import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export const PageHeader = ({ title, description, children }: PageHeaderProps) => (
  <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-5 lg:flex-row lg:items-center lg:justify-between lg:px-8">
    <div>
      <p className="text-sm font-semibold text-blue-700">Noderno OS v0.3</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-950 sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
        {description}
      </p>
    </div>
    {children ? <div className="shrink-0">{children}</div> : null}
  </header>
);
