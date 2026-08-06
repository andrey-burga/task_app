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
import { UserDetailPage } from "./features/admin/pages/UserDetailPage"
import { MealsPage } from "./features/admin/pages/MealsPageAdmin"
import { UsersPage } from "./features/admin/pages/UsersPage"
import { AdminDashboard } from "./features/admin/pages/AdminDashboard"
import PatientBodyMap from "./features/assessment/pages/prueba12"
// Importa tu nuevo panel de nutricionista
import { NutritionistDashboard } from "./features/nutriotional/components/NutritionistDashboard"
const App: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Routes>

      {/* 👤 GRUPO 1: CLIENTES / USUARIOS COMUNES (Llevan MainLayout) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Rutas Protegidas de Usuario */}
        <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
        <Route path="/nutrition" element={<ProtectedRoute><NutritionPage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/profile-setup" element={<ProfileSetupPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/403" element={<Forbidden403 />} />
      </Route>
      <Route
        path="/prueba123"
        element={<PatientBodyMap patientId={2} />}
      />


      {/* 🍏 GRUPO 2: PANEL EXCLUSIVO DEL NUTRICIONISTA (Fuera del MainLayout para ocupar toda la pantalla) */}
      <Route
        path="/nutritionist/dashboard"
        element={
          <ProtectedRoute>
            <NutritionistDashboard />
          </ProtectedRoute>
        }
      />


      {/* 🔐 GRUPO 3: ADMINISTRACIÓN */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/users" element={<UsersPage />} />
      <Route path="/admin/meals" element={<MealsPage />} />
      <Route
        path="/admin/users/:id"
        element={<UserDetailPage onBack={() => navigate("/admin/users")} />}
      />

      {/* 🚫 COMODÍN GLOBAL 404 */}
      <Route path="*" element={<NotFound />} />

    </Routes>
  )
}

export default App