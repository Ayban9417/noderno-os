import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { flatNavigationItems } from "../app/navigation";
import AppLayout from "../layouts/AppLayout";
import LoginPage from "../modules/auth/pages/LoginPage";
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
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            {placeholderRoutes.map((item) => (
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
