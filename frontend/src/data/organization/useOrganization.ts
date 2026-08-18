import { useContext } from "react";

import { OrganizationContext } from "./organizationContext";

export const useOrganization = () => {
  const value = useContext(OrganizationContext);

  if (!value) {
    throw new Error("useOrganization must be used within OrganizationProvider.");
  }

  return value;
};
