import { createContext } from "react";

import type { OrganizationMembership } from "./organizationRepository";

export type OrganizationContextValue = {
  activeMembership: OrganizationMembership | null;
  activeOrganizationId: string | null;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
};

export const OrganizationContext =
  createContext<OrganizationContextValue | null>(null);
