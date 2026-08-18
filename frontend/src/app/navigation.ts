import {
  Boxes,
  Building2,
  CheckSquare,
  FileText,
  FlaskConical,
  FolderKanban,
  LayoutDashboard,
  RadioTower,
  Settings,
  ShieldAlert,
  Target,
  TrendingUp,
  UserRoundCog,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavigationItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  phase: string;
};

export type NavigationGroup = {
  label: string;
  items: NavigationItem[];
};

export const navigationGroups: NavigationGroup[] = [
  {
    label: "Command",
    items: [
      {
        label: "Overview",
        path: "/dashboard",
        icon: LayoutDashboard,
        phase: "v0.1",
      },
    ],
  },
  {
    label: "Grow",
    items: [
      { label: "Sales", path: "/sales", icon: TrendingUp, phase: "Phase 2" },
      { label: "Clients", path: "/clients", icon: Users, phase: "Phase 2" },
    ],
  },
  {
    label: "Execute",
    items: [
      { label: "Projects", path: "/projects", icon: FolderKanban, phase: "Phase 2" },
      { label: "Tasks", path: "/tasks", icon: CheckSquare, phase: "Phase 2" },
    ],
  },
  {
    label: "Innovate",
    items: [
      { label: "R&D Lab", path: "/rd-lab", icon: FlaskConical, phase: "Phase 2" },
      { label: "Products", path: "/products", icon: Boxes, phase: "Phase 2" },
      {
        label: "IoT Operations",
        path: "/iot-operations",
        icon: RadioTower,
        phase: "Phase 3",
      },
    ],
  },
  {
    label: "Manage",
    items: [
      { label: "Finance", path: "/finance", icon: Wallet, phase: "Phase 2" },
      { label: "Team", path: "/team", icon: UserRoundCog, phase: "Phase 2" },
    ],
  },
  {
    label: "Lead",
    items: [
      { label: "Strategy", path: "/strategy", icon: Target, phase: "Phase 2" },
      {
        label: "Risks & Decisions",
        path: "/risks-decisions",
        icon: ShieldAlert,
        phase: "Phase 2",
      },
      { label: "Reports", path: "/reports", icon: FileText, phase: "Phase 2" },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Company", path: "/company", icon: Building2, phase: "Phase 2" },
      { label: "Settings", path: "/settings", icon: Settings, phase: "Phase 2" },
    ],
  },
];

export const flatNavigationItems = navigationGroups.flatMap((group) => group.items);
