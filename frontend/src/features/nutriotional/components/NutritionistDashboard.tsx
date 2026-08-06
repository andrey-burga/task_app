import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AssessmentForm } from '../../assessment/components/AssessmentForm';
import { PatientsView } from './PatientsView';
import { PatientDetailView } from './PatientDetailView';
import { ScheduleView } from './ScheduleView';
import { useAuth } from '../../../context/AuthContext';
import type { AssessmentFormData } from '../../assessment/types/assessment';
import {
  BarChart3,
  Users,
  ClipboardList,
  Calendar,
  Menu,
  X,
  AlertTriangle
} from 'lucide-react';

type DashboardView = 'dashboard' | 'patients' | 'new_assessment' | 'schedule' | 'settings' | 'patient_detail';

interface NavItemConfig {
  id: DashboardView;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

export const NutritionistDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [currentView, setCurrentView] = useState<DashboardView>('new_assessment');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [patientId, setPatientId] = useState<number | string>(1);
  const [patientName, setPatientName] = useState<string>('María Pérez');
  const nutritionistName = user?.username || "Lic. Carlos Mendoza";

  const nutritionistId = user?.id || 10;

  const handleSaveAssessment = (data: AssessmentFormData) => {
    console.log("Evaluación guardada con éxito:", data);
    alert("¡Evaluación guardada correctamente!");
  };

  const handleSwitchToNormalView = () => {
    navigate('/dashboard');
  };

  const navItems: NavItemConfig[] = [
    { id: 'dashboard', label: 'Resumen General', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'patients', label: 'Mis Pacientes', icon: <Users className="w-5 h-5" /> },
    { id: 'new_assessment', label: 'Nueva Evaluación (ISAK)', icon: <ClipboardList className="w-5 h-5" /> },
    { id: 'schedule', label: 'Agenda y Citas', icon: <Calendar className="w-5 h-5" /> },
  ];

  const getHeaderTitle = () => {
    switch (currentView) {
      case 'new_assessment': return `Evaluando a: ${patientName}`;
      case 'dashboard': return 'Panel de Control';
      case 'patients': return 'Gestión de Pacientes';
      case 'schedule': return 'Calendario de Citas';
      case 'patient_detail': return `Historial de: ${patientName}`;
      default: return 'Panel Profesional';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row font-sans text-gray-800">

      {/* 1. BARRA LATERAL (SIDEBAR) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col shadow-xl`}
      >
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center font-bold text-xl shadow-lg shadow-emerald-500/30 text-white">
              N
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight tracking-wide">NutriPortal</h1>
              <span className="text-xs text-slate-400">Panel Profesional</span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-slate-400 hover:text-white transition-colors p-1"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setSidebarOpen(false);
                }}
                disabled={item.disabled}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/20'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-sm text-white shadow-inner overflow-hidden">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={nutritionistName} className="w-full h-full object-cover" />
            ) : (
              nutritionistName.charAt(0)
            )}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{nutritionistName}</p>
            <p className="text-xs text-emerald-400 truncate">Nutricionista Clínico</p>
          </div>
        </div>
      </aside>

      {/* 2. CONTENEDOR PRINCIPAL */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">

        {/* Header Superior Ampliado */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-40 px-6 lg:px-10 py-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-gray-800 tracking-tight">
                {getHeaderTitle()}
              </h2>
              <p className="text-xs text-gray-400">Sesión activa ID: {nutritionistId}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-slate-50 hover:bg-slate-100 transition-colors px-3.5 py-1.5 rounded-full border border-slate-200">
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">Cambiar a Vista Normal</span>
              <button
                type="button"
                onClick={handleSwitchToNormalView}
                title="Ir a la interfaz pública / usuario"
                className="w-11 h-6 bg-emerald-600 rounded-full p-1 transition-colors duration-300 relative focus:outline-none shadow-xs"
              >
                <div className="bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 translate-x-5" />
              </button>
            </div>

            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
              Consulta en curso
            </span>
          </div>
        </header>

        {/* Contenido Dinámico Principal (Aprovechando todo el ancho de pantalla) */}
        <main className="flex-1 p-6 lg:p-10 w-full mx-auto">
          {currentView === 'new_assessment' && (
            <AssessmentForm
              patientId={patientId}
              nutritionistId={nutritionistId}
              onSubmit={(savedData) => {
                handleSaveAssessment(savedData as AssessmentFormData);
                setCurrentView('patient_detail');
              }}
              onCancel={() => setCurrentView('patients')}
            />
          )}

          {currentView === 'dashboard' && (
            <div className="w-full bg-white rounded-2xl shadow-sm p-8 lg:p-12 border border-gray-200 text-center py-20">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto text-2xl mb-4 shadow-inner">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Bienvenido a tu panel general</h3>
              <p className="text-gray-500 mt-2 max-w-lg mx-auto text-sm">
                Aquí podrás visualizar tus métricas del mes, pacientes recientes y accesos rápidos de forma centralizada.
              </p>
              <button
                onClick={() => setCurrentView('new_assessment')}
                className="mt-6 bg-emerald-600 text-white px-6 py-3 rounded-xl font-medium shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all text-sm"
              >
                Iniciar nueva evaluación antropométrica
              </button>
            </div>
          )}

          {currentView === 'patients' && (
            <PatientsView
              onSelectPatient={(id, name) => {
                setPatientId(id);
                setPatientName(name);
                setCurrentView('new_assessment');
              }}
              onViewHistory={(id, name) => {
                setPatientId(id);
                setPatientName(name);
                setCurrentView('patient_detail');
              }}
            />
          )}

          {currentView === 'schedule' && (
            <ScheduleView
              onSelectPatient={(selectedPatientId, selectedPatientName) => {
                setPatientId(selectedPatientId);
                setPatientName(selectedPatientName);
                setCurrentView('patient_detail');
              }}
            />
          )}

          {currentView === 'patient_detail' && (
            patientId ? (
              <PatientDetailView
                patientId={patientId}
                patientName={patientName}
                onBack={() => setCurrentView('patients')}
                onNewAssessment={(id, name) => {
                  setPatientId(id);
                  setPatientName(name);
                  setCurrentView('new_assessment');
                }}
              />
            ) : (
              <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm p-8 border border-gray-200 text-center py-12">
                <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
                <p className="text-gray-700 font-medium mt-3">No se ha seleccionado ningún paciente.</p>
                <p className="text-xs text-gray-400 mt-1">Por favor, elige un paciente de la lista para ver su expediente.</p>
                <button
                  onClick={() => setCurrentView('patients')}
                  className="mt-5 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-emerald-700 transition-all shadow-sm"
                >
                  Seleccionar un paciente
                </button>
              </div>
            )
          )}
        </main>
      </div>
    </div>
  );
};