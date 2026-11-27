import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import MeasurementsTab from './MeasurementsTab';
import SkinfoldsTab from './SkinfoldsTab';
import PerimetersTab from './PerimetersTab';
import BreadthsTab from './BreadthsTab';
import { EquipmentTab } from './EquipmentTab';
import { assessmentService } from '../services/assessments';

import { 
  ArrowLeft, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  Heart, 
  Calendar, 
  Settings, 
  Scale, 
  Ruler, 
  Maximize2, 
  Bone, 
  AlertTriangle 
} from 'lucide-react';

import type { AssessmentFormProps, AssessmentFormData} from "../types/assessment"
import type { UserProfileData } from '../../profile/types/profile';

type TabSection = 'equipment' | 'measurements' | 'skinfolds' | 'perimeters' | 'breadths' | 'notes';

const formatSex = (sex?: string | null) => {
  if (!sex) return 'No especificado';
  const s = sex.toLowerCase();
  if (s === 'male' || s === 'm') return 'Masculino';
  if (s === 'female' || s === 'f') return 'Femenino';
  return sex;
};

const formatGoal = (goal?: string | null) => {
  if (!goal) return 'No especificado';
  const goalsMap: Record<string, string> = {
    fat_loss: 'Pérdida de Grasa',
    muscle_gain: 'Ganancia Muscular',
    maintenance: 'Mantenimiento',
    recomposition: 'Recomposición Corporal',
    performance: 'Rendimiento Deportivo'
  };
  return goalsMap[goal.toLowerCase()] || goal;
};

const normalizeSex = (sex?: string | null) => {
  if (!sex) return 'M';
  const s = sex.toLowerCase();
  return s === 'female' || s === 'f' ? 'F' : 'M';
};

export const AssessmentForm: React.FC<AssessmentFormProps> = ({
  patientId,
  patientData,
  nutritionistId,
  onSubmit,
  onCancel,
  onProfileUpdated
}) => {
  const [activeTab, setActiveTab] = useState<TabSection>('equipment');
  const [fetchedProfile, setFetchedProfile] = useState<UserProfileData | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [assessmentsHistory] = useState<[]>([]);

  const currentProfile = fetchedProfile || patientData?.profile;

  // Cargar perfil usando el servicio
  useEffect(() => {
    let isMounted = true;
    const fetchPatientProfile = async () => {
      if (!patientId) return;
      setLoadingHistory(true);
      try {
        const data = await assessmentService.getProfile(patientId);
        if (isMounted && data) {
          setFetchedProfile(data);
        }
      } catch (error) {
        console.error("Error al cargar el perfil del usuario:", error);
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    };

    fetchPatientProfile();
    return () => {
      isMounted = false;
    };
  }, [patientId]);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const [profileForm, setProfileForm] = useState({
    age: currentProfile?.age ?? '',
    sex: normalizeSex(currentProfile?.sex),
    activity_level: currentProfile?.activity_level ?? 'sedentario',
    goal: currentProfile?.goal ?? ''
  });

  const handleOpenProfileModal = (open: boolean) => {
    if (open && currentProfile) {
      setProfileForm({
        age: currentProfile.age ?? '',
        sex: normalizeSex(currentProfile.sex),
        activity_level: currentProfile.activity_level ?? 'sedentario',
        goal: currentProfile.goal ?? ''
      });
    }
    setShowProfileModal(open);
  };

  const [formData, setFormData] = useState<AssessmentFormData>({
    patient_id: patientId,
    nutritionist_id: nutritionistId,
    notes: '',
    recommendations: '',
    next_visit: '',
    equipment: {
      hasScale: true,
      hasStadiometer: true,
      hasSkinfoldCaliper: true,
      hasAnthropometricTape: true,
      hasPachymeter: true,
      hasBia: false,
    },
    measurements: { weight: '', height: '', heart_rate: '', systolic_pressure: '', diastolic_pressure: '' },
    skinfolds: { triceps: '', biceps: '', subscapular: '', chest: '', axilla: '', iliac_crest: '', suprailiac: '', abdominal: '', thigh: '', calf: '' },
    perimeters: { neck: '', shoulder: '', chest: '', waist: '', abdomen: '', hip: '', arm_relaxed: '', arm_flexed: '', forearm: '', thigh: '', calf: '' },
    breadth: { humerus: '', femur: '', wrist: '', ankle: '', biacromial: '', biiliocristal: '' }
  });

  // Guardar Perfil mediante el servicio
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);

    try {
      const payload = {
        age: profileForm.age ? Number(profileForm.age) : null,
        sex: profileForm.sex,
        activity_level: profileForm.activity_level,
        goal: profileForm.goal
      };

      await assessmentService.updateProfile(patientId, payload);
      const updatedData = await assessmentService.getProfile(patientId);
      
      if (updatedData) {
        setFetchedProfile(updatedData);
      }

      setShowProfileModal(false);
      toast.success("Perfil del paciente actualizado");
      if (onProfileUpdated) onProfileUpdated();
    } catch (error) {
      console.error("Error al guardar perfil:", error);
      const errObj = error as { response?: { data?: { detail?: string } } };
      toast.error(errObj.response?.data?.detail || "No se pudo guardar la información del perfil.");
    } finally {
      setProfileLoading(false);
    }
  };

  const updateSection = <K extends keyof AssessmentFormData>(section: K, data: Partial<AssessmentFormData[K]>) => {
    setFormData(prev => ({
      ...prev,
      [section]: typeof prev[section] === 'object' && prev[section] !== null
        ? { ...(prev[section] as object), ...data }
        : data
    }));
  };

  const parseNullableNumber = (val: string | number | undefined | null): number | null => {
    if (val === '' || val === null || val === undefined) return null;
    const parsed = Number(val);
    return isNaN(parsed) ? null : parsed;
  };

  const sanitizeSection = <T extends Record<string, unknown>>(obj: T): Record<keyof T, number | null> | null => {
    const result: Record<string, number | null> = {};
    let hasValue = false;

    Object.entries(obj).forEach(([key, value]) => {
      const num = parseNullableNumber(value as string | number | undefined | null);
      result[key] = num;
      if (num !== null) hasValue = true;
    });

    return hasValue ? (result as Record<keyof T, number | null>) : null;
  };

  // Guardar Evaluación mediante el servicio
  const handleSaveAssessment = async () => {
    const payload = {
      patient_id: Number(formData.patient_id),
      notes: formData.notes.trim() || null,
      recommendations: formData.recommendations.trim() || null,
      next_visit: formData.next_visit ? new Date(formData.next_visit).toISOString() : null,

      measurements: {
        weight: Number(formData.measurements.weight),
        height: Number(formData.measurements.height),
        heart_rate: parseNullableNumber(formData.measurements.heart_rate),
        systolic_pressure: parseNullableNumber(formData.measurements.systolic_pressure),
        diastolic_pressure: parseNullableNumber(formData.measurements.diastolic_pressure),
      },

      skinfolds: formData.equipment.hasSkinfoldCaliper ? sanitizeSection(formData.skinfolds) : null,
      perimeters: formData.equipment.hasAnthropometricTape ? sanitizeSection(formData.perimeters) : null,
      breadths: formData.equipment.hasPachymeter ? sanitizeSection(formData.breadth) : null,
    };

    try {
      const responseData = await assessmentService.createAssessment(payload);
      if (onSubmit) {
        onSubmit(responseData);
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: unknown } }; message?: string };
      const detailData = err.response?.data?.detail;
      const detailMessage = typeof detailData === 'object' && detailData !== null
        ? JSON.stringify(detailData, null, 2)
        : typeof detailData === 'string'
          ? detailData
          : err.message;

      toast.error(detailMessage || "Hubo un error al guardar la evaluación.");
    }
  };

  const allTabs: { id: TabSection; label: string; icon: React.ReactNode; show: boolean }[] = [
    { id: 'equipment', label: 'Equipamiento', icon: <Settings className="w-4 h-4" />, show: true },
    { id: 'measurements', label: 'Básicas y Vitales', icon: <Scale className="w-4 h-4" />, show: formData.equipment.hasScale || formData.equipment.hasStadiometer || formData.equipment.hasBia },
    { id: 'skinfolds', label: 'Pliegues (ISAK)', icon: <Ruler className="w-4 h-4" />, show: formData.equipment.hasSkinfoldCaliper },
    { id: 'perimeters', label: 'Perímetros', icon: <Maximize2 className="w-4 h-4" />, show: formData.equipment.hasAnthropometricTape },
    { id: 'breadths', label: 'Diámetros Óseos', icon: <Bone className="w-4 h-4" />, show: formData.equipment.hasPachymeter },
    { id: 'notes', label: 'Notas y Citas', icon: <FileText className="w-4 h-4" />, show: true }
  ];

  const visibleTabs = allTabs.filter(tab => tab.show);

  const handleNextTab = () => {
    const currentIndex = visibleTabs.findIndex(t => t.id === activeTab);
    if (currentIndex < visibleTabs.length - 1) {
      setActiveTab(visibleTabs[currentIndex + 1].id);
    }
  };

  const handlePrevTab = () => {
    const currentIndex = visibleTabs.findIndex(t => t.id === activeTab);
    if (currentIndex > 0) {
      setActiveTab(visibleTabs[currentIndex - 1].id);
    }
  };

  const hasProfile = Boolean(currentProfile?.age || currentProfile?.sex);

  return (
    <div className="w-full bg-white rounded-2xl overflow-hidden border border-slate-200/80 flex flex-col">

      {/* HEADER DE CONTEXTO DEL PACIENTE CON INTEGRACIÓN DE PERFIL */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-teal-700 px-6 py-5 text-white flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1.5 w-full sm:w-auto">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider font-bold bg-emerald-950/40 text-emerald-100 px-3 py-1 rounded-lg border border-emerald-500/20 inline-flex items-center">
                Evaluación Antropométrica Profesional (ISAK)
              </span>
              {loadingHistory ? (
                <span className="text-xs text-emerald-200">Cargando historial...</span>
              ) : assessmentsHistory.length > 0 && (
                <span className="bg-emerald-800 text-emerald-100 px-2 py-0.5 rounded-full text-[10px] font-medium border border-emerald-500/30">
                  {assessmentsHistory.length} previas
                </span>
              )}
            </div>
          </div>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs font-semibold bg-emerald-950/30 hover:bg-emerald-950/60 text-white px-4 py-2 rounded-xl transition-all duration-200 border border-emerald-500/30 flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al listado</span>
            </button>
          )}
        </div>

        {/* INFORMACIÓN AMPLIADA DEL PERFIL DEL PACIENTE (OPTIMIZADA) */}
        <div className="bg-emerald-950/30 p-4 rounded-xl border border-emerald-500/20 backdrop-blur-xs">
          {hasProfile ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs md:text-sm">
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-y-1.5 gap-x-4">
                <div>🎂 <strong>Edad:</strong> {currentProfile?.age ? `${currentProfile.age} años` : 'S/I'}</div>
                <div className="hidden sm:inline opacity-40">•</div>
                <div>👤 <strong>Sexo:</strong> {formatSex(currentProfile?.sex)}</div>
                <div className="hidden sm:inline opacity-40">•</div>
                <div>⚡ <strong>Actividad:</strong> {currentProfile?.activity_level || 'No especificada'}</div>
                <div className="hidden sm:inline opacity-40">•</div>
                <div>🎯 <strong>Objetivo:</strong> {formatGoal(currentProfile?.goal)}</div>
              </div>
              <button
                type="button"
                onClick={() => handleOpenProfileModal(!showProfileModal)}
                className="bg-emerald-800/90 hover:bg-emerald-800 text-emerald-100 px-3 py-1.5 rounded-lg text-xs font-semibold transition border border-emerald-600/40 shrink-0 shadow-xs"
              >
                {showProfileModal ? 'Ocultar Edición' : 'Editar Perfil'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <span className="bg-amber-500/20 text-amber-100 px-3 py-1.5 rounded-lg border border-amber-400/30 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" /> Perfil Incompleto o sin datos antropométricos registrados.
              </span>
              <button
                type="button"
                onClick={() => handleOpenProfileModal(!showProfileModal)}
                className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs px-4 py-2 rounded-lg transition shadow-xs shrink-0"
              >
                {showProfileModal ? 'Cerrar' : 'Completar Perfil'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FORMULARIO DESPLEGABLE / MODAL PARA CREAR O EDITAR EL PERFIL */}
      {showProfileModal && (
        <div className="bg-emerald-50/95 border-b border-emerald-200 p-5 md:p-6 transition-all shadow-inner">
          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-4xl mx-auto">
            <div className="flex justify-between items-center border-b border-emerald-200 pb-2">
              <h4 className="font-bold text-sm text-emerald-900 flex items-center gap-1.5">
                <span>{hasProfile ? '✏️' : '📋'}</span>
                {hasProfile ? 'Editar Datos del Perfil del Paciente' : 'Completar Perfil del Paciente'}
              </h4>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="text-gray-400 hover:text-gray-700 text-xs font-bold px-2 py-1 rounded"
              >
                ✕ Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Edad (años)</label>
                <input
                  type="number"
                  placeholder="Ej: 28"
                  value={profileForm.age}
                  onChange={e => setProfileForm({ ...profileForm, age: e.target.value })}
                  className="w-full p-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Sexo Biológico</label>
                <select
                  value={profileForm.sex}
                  onChange={e => setProfileForm({ ...profileForm, sex: e.target.value })}
                  className="w-full p-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none"
                >
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nivel de Actividad</label>
                <select
                  value={profileForm.activity_level}
                  onChange={e => setProfileForm({ ...profileForm, activity_level: e.target.value })}
                  className="w-full p-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none"
                >
                  <option value="sedentario">Sedentario</option>
                  <option value="ligero">Ligero (1-3 días/sem)</option>
                  <option value="moderate">Moderado (3-5 días/sem)</option>
                  <option value="activo">Activo (6-7 días/sem)</option>
                  <option value="muy_activo">Muy Activo (Atleta)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Objetivo Nutricional</label>
                <select
                  value={profileForm.goal}
                  onChange={e => setProfileForm({ ...profileForm, goal: e.target.value })}
                  className="w-full p-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none"
                >
                  <option value="fat_loss">Pérdida de Grasa</option>
                  <option value="muscle_gain">Ganancia Muscular</option>
                  <option value="maintenance">Mantenimiento</option>
                  <option value="recomposition">Recomposición Corporal</option>
                  <option value="performance">Rendimiento Deportivo</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs rounded-xl font-medium transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={profileLoading}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-semibold transition shadow-sm disabled:opacity-50 flex items-center gap-1.5"
              >
                {profileLoading ? 'Guardando...' : 'Guardar Perfil'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PESTAÑAS (TABS) */}
      <div className="bg-slate-50/70 px-6 py-3.5 border-b border-slate-200/80 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2 min-w-max">
          {visibleTabs.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <span className="opacity-90">{tab.icon}</span>
                <span>{idx + 1}. {tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="p-6 md:p-8 min-h-[460px] flex flex-col justify-between transition-all duration-300">
        <div className="w-full">
          {activeTab === 'equipment' && (
            <EquipmentTab
              equipment={formData.equipment}
              onChange={(newEquipment) => setFormData(prev => ({ ...prev, equipment: newEquipment }))}
              onNext={handleNextTab}
            />
          )}

          {activeTab === 'measurements' && (
            <MeasurementsTab data={formData.measurements} onChange={(d) => updateSection('measurements', d)} />
          )}

          {activeTab === 'skinfolds' && (
            <SkinfoldsTab data={formData.skinfolds} onChange={(d) => updateSection('skinfolds', d)} />
          )}

          {activeTab === 'perimeters' && (
            <PerimetersTab data={formData.perimeters} onChange={(d) => updateSection('perimeters', d)} />
          )}

          {activeTab === 'breadths' && (
            <BreadthsTab data={formData.breadth} onChange={(d) => updateSection('breadth', d)} />
          )}

          {activeTab === 'notes' && (
            <div className="space-y-5 max-w-3xl mx-auto animate-in fade-in duration-300">
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-600" /> Notas de la Evaluación
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full rounded-xl bg-white border border-gray-200 p-3 text-sm focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition shadow-2xs"
                    placeholder="Observaciones generales sobre la consulta o estado físico..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-emerald-600" /> Recomendaciones Nutricionales
                  </label>
                  <textarea
                    rows={3}
                    value={formData.recommendations}
                    onChange={e => setFormData({ ...formData, recommendations: e.target.value })}
                    className="w-full rounded-xl bg-white border border-gray-200 p-3 text-sm focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition shadow-2xs"
                    placeholder="Pautas, dieta sugerida y sugerencias de hidratación..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-600" /> Próxima Visita de Seguimiento
                  </label>
                  <div className="relative w-full md:max-w-xs">
                    <input
                      type="datetime-local"
                      value={formData.next_visit}
                      onChange={e => setFormData({ ...formData, next_visit: e.target.value })}
                      className="w-full rounded-xl bg-white border border-gray-200 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition shadow-2xs text-gray-700 font-medium cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NAVEGACIÓN INFERIOR */}
      {activeTab !== 'equipment' && (
        <div className="px-6 md:px-8 py-4 bg-gray-50/80 border-t border-gray-200 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevTab}
            className="px-4 py-2.5 text-xs md:text-sm font-semibold text-gray-700 bg-white hover:bg-gray-100 rounded-xl border border-gray-200 transition shadow-2xs flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" /> Anterior
          </button>

          {activeTab !== 'notes' ? (
            <button
              type="button"
              onClick={handleNextTab}
              className="px-5 py-2.5 text-xs md:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
            >
              Siguiente <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSaveAssessment}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs md:text-sm px-6 py-2.5 rounded-xl shadow-md shadow-emerald-600/25 transition-all flex items-center gap-2 transform active:scale-95"
            >
              <span>Guardar Evaluación Completa</span>
              <span className="bg-emerald-700 p-1 rounded-md text-xs flex items-center justify-center">
                <Check className="w-3.5 h-3.5" />
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};