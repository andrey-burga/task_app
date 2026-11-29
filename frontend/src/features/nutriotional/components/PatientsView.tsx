import React, { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { api, parsePlanUpgradeError } from '../../../api/client';
import { getEffectiveUserPlan, useAuth } from '../../../context/AuthContext';
import { useUpgradeModal } from '../../billing/UpgradeModalContext';
import { AxiosError } from 'axios';
import {
  Users,
  UserPlus,
  Search,
  History,
  Zap,
  FileText,
  X,
  AlertCircle,
  Calendar,
  ShieldAlert,
  CheckCircle2,
  Link as LinkIcon,
  UserCheck,
  Lock,
} from 'lucide-react';

interface Patient {
  id: number;
  username: string;
  email: string;
  avatar_url?: string;
}

interface PatientsViewProps {
  onSelectPatient: (patientId: number, patientName: string) => void;
  onViewHistory: (patientId: number, patientName: string) => void;
}

interface ApiErrorResponse {
  detail?: string;
}

export const PatientsView: React.FC<PatientsViewProps> = ({ onSelectPatient, onViewHistory }) => {
  const { user } = useAuth();
  const { openUpgradeModal } = useUpgradeModal();
  const isClinicalUnlocked = user?.role === 'admin' || getEffectiveUserPlan(user) === 'clinical';

  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'assign' | 'register'>('assign');

  const [assignEmail, setAssignEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [selectedPatientForHistory, setSelectedPatientForHistory] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [historyAssessments, setHistoryAssessments] = useState<
    Array<{ assessment_id: number; measured_at: string }>
  >([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | null>(null);

  const handleOpenHistory = async (patientId: number, patientName: string) => {
    setSelectedPatientForHistory({ id: patientId, name: patientName });
    setLoadingHistory(true);
    setHistoryAssessments([]);
    setSelectedAssessmentId(null);

    try {
      const response = await api.get(
        `/assessments/patient/${patientId}/assessments/history?limit=5`
      );
      const assessments = response.data || [];
      setHistoryAssessments(assessments);

      if (assessments.length > 0) {
        setSelectedAssessmentId(assessments[0].assessment_id);
      }
    } catch {
      toast.error('No se pudo cargar el historial de evaluaciones.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/assessments/nutritionist/my-patients');
      const responseData = response.data;
      const patientList = Array.isArray(responseData)
        ? responseData
        : responseData?.patients || responseData?.data || [];

      setPatients(patientList);
      setError(null);
    } catch {
      setError('No se pudo cargar la lista de pacientes.');
      setPatients([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      void fetchPatients();
    }
  }, [fetchPatients]);

  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    setSuccessMessage(null);

    try {
      if (modalMode === 'assign') {
        const response = await api.post('/assessments/assign-patient', { email: assignEmail });
        const assignedPatientName = response.data?.patient?.username || assignEmail;
        setSuccessMessage(`Paciente "${assignedPatientName}" asignado correctamente.`);
        setAssignEmail('');
      } else {
        await api.post('/auth/register', {
          username: regUsername,
          email: regEmail,
          password: regPassword,
        });
        await api.post('/assessments/assign-patient', { email: regEmail });
        setSuccessMessage(`Paciente "${regUsername}" registrado y asociado.`);
        setRegUsername('');
        setRegEmail('');
        setRegPassword('');
      }

      void fetchPatients();
      setTimeout(() => {
        setShowModal(false);
        setSuccessMessage(null);
      }, 1200);
    } catch (err: unknown) {
      const upgradeErr = parsePlanUpgradeError(err);
      if (upgradeErr) {
        setShowModal(false);
        openUpgradeModal({
          requiredPlan: upgradeErr.requiredPlan,
          feature: upgradeErr.feature || 'nutritionist_patients_limit',
          reason: upgradeErr.detail,
        });
        return;
      }
      const errorObj = err as AxiosError<ApiErrorResponse>;
      setModalError(
        errorObj.response?.data?.detail ||
          (modalMode === 'assign'
            ? 'No se encontró un usuario con ese correo o ya está asignado.'
            : 'Hubo un error al registrar. El correo o usuario podrían estar en uso.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPatients = patients.filter(
    (patient) =>
      patient.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center text-slate-500 text-sm">
        Cargando pacientes...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto bg-white rounded-2xl p-6 border border-slate-200/80 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Gestión de Pacientes ({patients.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Administra tus pacientes y realiza evaluaciones antropométricas ISAK.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!isClinicalUnlocked && patients.length >= 2) {
              openUpgradeModal({
                requiredPlan: 'clinical',
                feature: 'nutritionist_patients_limit',
                reason:
                  'Tu plan actual permite gestionar hasta 2 pacientes activos. Activa Kawsay Clínico para ampliar tu cartera sin límites.',
              });
              return;
            }
            setModalError(null);
            setSuccessMessage(null);
            setShowModal(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
        >
          {!isClinicalUnlocked && patients.length >= 2 ? (
            <Lock className="w-4 h-4" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          <span>Inscribir / Asociar</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 text-rose-700 rounded-xl text-sm border border-rose-200 flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {patients.length > 0 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre o correo electrónico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
          />
        </div>
      )}

      {patients.length === 0 ? (
        <div className="text-center py-14 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
          <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-slate-800 font-semibold text-sm">Aún no tienes pacientes registrados.</p>
          <p className="text-xs text-slate-500 mt-1">
            Asocia una cuenta existente o registra un paciente para comenzar.
          </p>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="text-center py-10 text-slate-500 text-sm bg-slate-50/50 rounded-xl">
          No se encontraron pacientes que coincidan con &ldquo;{searchTerm}&rdquo;.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPatients.map((patient) => (
            <div
              key={patient.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white hover:bg-slate-50/70 border border-slate-200/80 rounded-xl transition-colors gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl overflow-hidden bg-emerald-50 flex items-center justify-center font-bold text-emerald-700 shrink-0 border border-emerald-200 text-xs">
                  {patient.avatar_url ? (
                    <img
                      src={patient.avatar_url}
                      alt={patient.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    patient.username?.substring(0, 2).toUpperCase() || 'P'
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">{patient.username}</h4>
                  <p className="text-xs text-slate-500">{patient.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => handleOpenHistory(patient.id, patient.username)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 text-slate-500" />
                  <span>Historial</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectPatient(patient.id, patient.username)}
                  className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors border border-emerald-200 hover:border-emerald-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Evaluar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedPatientForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200/80 space-y-5">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-base font-bold text-slate-900">Historial de Evaluaciones</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paciente:{' '}
                  <span className="font-semibold text-emerald-700">
                    {selectedPatientForHistory.name}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPatientForHistory(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingHistory ? (
              <div className="text-center py-10 text-slate-500 text-sm">Cargando evaluaciones...</div>
            ) : historyAssessments.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm bg-slate-50 rounded-xl border border-dashed border-slate-200">
                Este paciente aún no registra evaluaciones antropométricas.
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Fecha de evaluación
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      value={selectedAssessmentId || ''}
                      onChange={(e) => setSelectedAssessmentId(Number(e.target.value))}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 bg-white font-medium text-slate-700"
                    >
                      {historyAssessments.map((item, index) => (
                        <option key={item.assessment_id} value={item.assessment_id}>
                          {index === 0 ? '[Más reciente] ' : ''}
                          {new Date(item.measured_at).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPatientForHistory(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    disabled={!selectedAssessmentId}
                    onClick={async () => {
                      if (!selectedAssessmentId) return;
                      try {
                        const response = await api.get(
                          `/assessments/patient/${selectedPatientForHistory.id}/pdf-report?assessment_id=${selectedAssessmentId}`,
                          { responseType: 'blob' }
                        );
                        const blob = new Blob([response.data], { type: 'application/pdf' });
                        const url = window.URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.setAttribute(
                          'download',
                          `Reporte_ISAK_${selectedPatientForHistory.name.replace(/\s+/g, '_')}_${selectedAssessmentId}.pdf`
                        );
                        document.body.appendChild(link);
                        link.click();
                        link.parentNode?.removeChild(link);
                        window.URL.revokeObjectURL(url);
                        toast.success('Reporte PDF descargado');
                      } catch (err) {
                        const errObj = err as { response?: { data?: unknown } };
                        if (errObj?.response?.data instanceof Blob) {
                          try {
                            errObj.response.data = JSON.parse(await errObj.response.data.text());
                          } catch {
                            // ignore
                          }
                        }
                        const upgradeErr = parsePlanUpgradeError(err);
                        if (upgradeErr) {
                          openUpgradeModal({
                            requiredPlan: upgradeErr.requiredPlan,
                            feature: upgradeErr.feature || 'clinical_pdf_export',
                            reason: upgradeErr.detail,
                          });
                          return;
                        }
                        toast.error('No se pudo descargar el PDF de esta evaluación.');
                      }
                    }}
                    className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Descargar PDF</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedAssessmentId}
                    onClick={() => {
                      if (!selectedAssessmentId) return;
                      onViewHistory(selectedPatientForHistory.id, selectedPatientForHistory.name);
                    }}
                    className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <span>Ver Dinámico</span>
                    <Zap className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200/80 space-y-5">
            <div className="flex justify-between items-center">
              <h4 className="text-base font-bold text-slate-900">Gestionar Paciente</h4>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => {
                  setModalMode('assign');
                  setModalError(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  modalMode === 'assign'
                    ? 'bg-white text-emerald-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Ya tiene cuenta</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalMode('register');
                  setModalError(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  modalMode === 'register'
                    ? 'bg-white text-emerald-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Registrar nuevo</span>
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmitModal} className="space-y-4">
              {modalMode === 'assign' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="paciente@correo.com"
                    value={assignEmail}
                    onChange={(e) => setAssignEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nombre de usuario
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="juan_perez"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="paciente@correo.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Contraseña temporal (mínimo 6 caracteres)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors disabled:opacity-50"
                >
                  {submitting
                    ? 'Procesando...'
                    : modalMode === 'assign'
                      ? 'Asociar Paciente'
                      : 'Crear y Asociar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};