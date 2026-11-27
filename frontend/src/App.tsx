import React from "react"
import {
  Routes,
  Route,
  useNavigate
} from "react-router-dom"

import LoginPage from "./features/auth/pages/LoginPage"
import TasksPage from "./features/tasks/pages/TasksPage"
import ProtectedRoute from "./routes/ProtectedRoute"
import MainLayout from "./layouts/MainLayout"
import NotFound from "./features/auth/components/NotFound"
import Forbidden403 from "./features/auth/components/Forbidden403"
import Homepage from "./features/home/pages/HomePage"
import NutritionPage from "./features/nutrition/pages/NutritionPage"
import ProfileSetupPage from "./features/profile/pages/ProfileSetupPage"
import RegisterPage from "./features/auth/pages/RegisterPage"
import DashboardPage from "./features/dashboard/pages/DashboardPage"
import { ProfilePage } from "./features/profile/pages/ProfilePage"
import BodyCompositionPage from "./features/assessment/pages/BodyCompositionPage"
import FinancePage from "./features/finance/pages/FinancePage"
import { UserDetailPage } from "./features/admin/pages/UserDetailPage"
import { MealsPage } from "./features/admin/pages/MealsPageAdmin"
import { UsersPage } from "./features/admin/pages/UsersPage"
import { AdminDashboard } from "./features/admin/pages/AdminDashboard"
import { AdminFoodsPage } from "./features/admin/pages/AdminFoodsPage"
import { NutritionistDashboard } from "./features/nutriotional/components/NutritionistDashboard"
import TermsPage from "./features/legal/pages/TermsPage"
import CookiesPage from "./features/legal/pages/CookiesPage"
import PrivacyPage from "./features/legal/pages/PrivacyPage"

const App: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Routes>
      {/* GRUPO 1: PLATAFORMA PRINCIPAL (Llevan MainLayout) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/terminos" element={<TermsPage />} />
        <Route path="/cookies" element={<CookiesPage />} />
        <Route path="/privacidad" element={<PrivacyPage />} />

        {/* Rutas Protegidas para cualquier usuario autenticado */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
        <Route path="/nutrition" element={<ProtectedRoute><NutritionPage /></ProtectedRoute>} />
        <Route path="/body-composition" element={<ProtectedRoute><BodyCompositionPage /></ProtectedRoute>} />
        <Route path="/finance" element={<ProtectedRoute><FinancePage /></ProtectedRoute>} />
        <Route path="/profile-setup" element={<ProtectedRoute><ProfileSetupPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/403" element={<Forbidden403 />} />
      </Route>

      {/* GRUPO 2: PANEL DEL NUTRICIONISTA */}
      <Route
        path="/nutritionist/dashboard"
        element={
          <ProtectedRoute allowedRoles={["nutritionist", "admin"]}>
            <NutritionistDashboard />
          </ProtectedRoute>
        }
      />

      {/* GRUPO 3: ADMINISTRACIÓN */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <UsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/foods"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminFoodsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/meals"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <MealsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users/:id"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <UserDetailPage onBack={() => navigate("/admin/users")} />
          </ProtectedRoute>
        }
      />

      {/* COMODÍN GLOBAL 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App