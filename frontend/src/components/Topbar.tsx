import { LogOut, Menu } from "lucide-react";

import { useAuthStore } from "../modules/auth/store/authStore";

type TopbarProps = {
  onOpenSidebar: () => void;
};

const Topbar = ({ onOpenSidebar }: TopbarProps) => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    void logout();
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 xl:hidden"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div>
          <p className="text-sm font-semibold text-slate-950">Executive Command Center</p>
          <p className="text-xs text-slate-500">Company operating health</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-950">
            {user?.email ?? "Founder workspace"}
          </p>
          <p className="text-xs text-slate-500">Leadership view</p>
        </div>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
