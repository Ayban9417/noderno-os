import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { flatNavigationItems } from "../app/navigation";
import { OrganizationProvider } from "../data/organization/OrganizationProvider";
import FinancePage from "../features/finance/pages/FinancePage";
import GovernancePage from "../features/governance/pages/GovernancePage";
import ProjectsPage from "../features/projects/pages/ProjectsPage";
import RDProgramsPage from "../features/rd/pages/RDProgramsPage";
import SalesPage from "../features/sales/pages/SalesPage";
import AppLayout from "../layouts/AppLayout";
import ForgotPasswordPage from "../modules/auth/pages/ForgotPasswordPage";
import LoginPage from "../modules/auth/pages/LoginPage";
import UpdatePasswordPage from "../modules/auth/pages/UpdatePasswordPage";
import DashboardPage from "../pages/DashboardPage";
import PlaceholderPage from "../pages/PlaceholderPage";
import ProtectedRoute from "./ProtectedRoute";

const placeholderRoutes = flatNavigationItems.filter(
  (item) => item.path !== "/dashboard"
);

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/update-password" element={<UpdatePasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <OrganizationProvider>
                <AppLayout />
              </OrganizationProvider>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/rd-lab" element={<RDProgramsPage />} />
            <Route path="/risks-decisions" element={<GovernancePage />} />
            {placeholderRoutes
              .filter(
                (item) =>
                  ![
                    "/sales",
                    "/projects",
                    "/finance",
                    "/rd-lab",
                    "/risks-decisions",
                  ].includes(item.path)
              )
              .map((item) => (
                <Route
                  key={item.path}
                  path={item.path.slice(1)}
                  element={<PlaceholderPage />}
                />
              ))}
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
