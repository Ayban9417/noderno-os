import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuthStore } from "../../modules/auth/store/authStore";
import { OrganizationContext } from "./organizationContext";
import { organizationRepository, type OrganizationMembership } from "./organizationRepository";

export const OrganizationProvider = ({ children }: { children: ReactNode }) => {
  const user = useAuthStore((state) => state.user);
  const userId = user?.id ?? null;
  const [memberships, setMemberships] = useState<OrganizationMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMemberships = useCallback(async () => {
    if (!userId) {
      setMemberships([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      setMemberships(await organizationRepository.listMembershipsForUser(userId));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load organization membership."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadMemberships();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadMemberships]);

  const activeMembership = memberships[0] ?? null;

  const value = useMemo(
    () => ({
      activeMembership,
      activeOrganizationId: activeMembership?.organizationId ?? null,
      loading,
      error,
      reload: loadMemberships,
    }),
    [activeMembership, error, loadMemberships, loading]
  );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <p className="text-sm font-medium text-slate-600">Loading organization...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <section className="max-w-xl rounded-lg border border-red-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-950">
            Organization could not be loaded
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{error}</p>
        </section>
      </main>
    );
  }

  if (!activeMembership) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <section className="max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-blue-700">Noderno OS setup</p>
          <h1 className="mt-2 text-xl font-semibold text-slate-950">
            Noderno OS is not connected to an organization yet.
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Create a Supabase user, insert the Noderno organization, then add an
            active organization membership for that user with the `founder` role.
            The v0.3 migration includes the required tables and RLS policies.
          </p>
        </section>
      </main>
    );
  }

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
};
