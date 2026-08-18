import { NavLink } from "react-router-dom";

import { navigationGroups } from "../app/navigation";

type SidebarProps = {
  onNavigate?: () => void;
};

const getNavClassName = ({ isActive }: { isActive: boolean }) =>
  [
    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition",
    isActive
      ? "bg-blue-50 text-blue-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
  ].join(" ");

const Sidebar = ({ onNavigate }: SidebarProps) => (
  <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
    <div className="border-b border-slate-200 px-5 py-5">
      <p className="text-lg font-semibold text-slate-950">Noderno OS</p>
      <p className="mt-1 text-sm text-slate-500">Executive operating console</p>
    </div>

    <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      <div className="space-y-5">
        {navigationGroups.map((group) => (
          <section key={group.label}>
            <h2 className="px-3 text-xs font-semibold uppercase text-slate-400">
              {group.label}
            </h2>
            <div className="mt-2 space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={getNavClassName}
                    onClick={onNavigate}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <span className="text-xs text-slate-400">{item.phase}</span>
                  </NavLink>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </nav>

    <div className="border-t border-slate-200 px-5 py-4">
      <p className="text-xs font-medium text-slate-500">Demo seed data</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        Prepared for Phase 1 validation.
      </p>
    </div>
  </aside>
);

export default Sidebar;
