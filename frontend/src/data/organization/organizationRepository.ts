import { supabase } from "../../services/supabase";
import type {
  OrganizationMembershipRow,
  OrganizationRow,
} from "../database/operationalRows";

export type OrganizationMembership = {
  id: string;
  organizationId: string;
  userId: string;
  role: string;
  status: string;
  organization: OrganizationRow;
};

type MembershipWithOrganization = OrganizationMembershipRow & {
  organizations: OrganizationRow | OrganizationRow[] | null;
};

const getJoinedOrganization = (
  organization: MembershipWithOrganization["organizations"]
) => (Array.isArray(organization) ? organization[0] ?? null : organization);

export const organizationRepository = {
  async listMembershipsForUser(userId: string): Promise<OrganizationMembership[]> {
    const { data, error } = await supabase
      .from("organization_memberships")
      .select(
        "id, organization_id, user_id, role, status, organizations(id, name, slug, default_currency)"
      )
      .eq("user_id", userId)
      .eq("status", "active");

    if (error) throw new Error("Could not load organization membership.");

    return ((data ?? []) as unknown as MembershipWithOrganization[]).flatMap(
      (membership) => {
        const organization = getJoinedOrganization(membership.organizations);

        if (!organization) {
          return [];
        }

        return [
          {
            id: membership.id,
            organizationId: membership.organization_id,
            userId: membership.user_id,
            role: membership.role,
            status: membership.status,
            organization,
          },
        ];
      }
    );
  },
};
