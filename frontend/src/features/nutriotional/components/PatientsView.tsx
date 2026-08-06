import React, { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../../../api/client';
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
    Sparkles,
    ShieldAlert,
    CheckCircle2,
    Link as LinkIcon,
    UserCheck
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
    const [patients, setPatients] = useState<Patient[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Estados del Modal y Pestañas
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState<'assign' | 'register'>('assign'); // 'assign' = ya tiene cuenta, 'register' = crear cuenta nueva
    
    // Formulario de Asociar (Ya tiene cuenta)
    const [assignEmail, setAssignEmail] = useState('');
    
    // Formulario de Registrar (No tiene cuenta)
    const [regUsername, setRegUsername] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    
    const [selectedPatientForHistory, setSelectedPatientForHistory] = useState<{ id: number; name: string } | null>(null);
    const [historyAssessments, setHistoryAssessments] = useState<Array<{ assessment_id: number; measured_at: string }>>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | null>(null);

    const handleOpenHistory = async (patientId: number, patientName: string) => {
        setSelectedPatientForHistory({ id: patientId, name: patientName });
        setLoadingHistory(true);
        setHistoryAssessments([]);
        setSelectedAssessmentId(null);

        try {
            const response = await api.get(`/assessments/patient/${patientId}/assessments/history?limit=5`);
            const assessments = response.data || [];
            setHistoryAssessments(assessments);

            if (assessments.length > 0) {
                setSelectedAssessmentId(assessments[0].assessment_id);
            }
        } catch (err) {
            console.error("Error al cargar el historial:", err);
            alert("No se pudo cargar el historial de evaluaciones.");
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
                : (responseData?.patients || responseData?.data || []);

            setPatients(patientList);
            setError(null);
        } catch (err: unknown) {
            console.error("Error al cargar pacientes:", err);
            setError("No se pudo cargar la lista de pacientes.");
            setPatients([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchedRef = useRef(false);

    useEffect(() => {
        if (!fetchedRef.current) {
            fetchedRef.current = true;
            fetchPatients();
        }
    }, [fetchPatients]);

    // Manejar la acción según la pestaña activa
    const handleSubmitModal = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setModalError(null);
        setSuccessMessage(null);

        try {
            if (modalMode === 'assign') {
                // Opción 1: El paciente ya tiene cuenta -> Solo asociar
                const response = await api.post('/assessments/assign-patient', { email: assignEmail });
                const assignedPatientName = response.data?.patient?.username || assignEmail;

                setSuccessMessage(`¡Paciente "${assignedPatientName}" asignado correctamente!`);
                setAssignEmail('');
            } else {
                // Opción 2: El paciente NO tiene cuenta -> Registrar y asociar
                await api.post('/auth/register', {
                    username: regUsername,
                    email: regEmail,
                    password: regPassword
                });

                await api.post('/assessments/assign-patient', { email: regEmail });

                setSuccessMessage(`¡Paciente "${regUsername}" registrado y asociado con éxito!`);
                setRegUsername('');
                setRegEmail('');
                setRegPassword('');
            }

            fetchPatients();

            // Cerrar modal automáticamente después de un momento de éxito
            setTimeout(() => {
                setShowModal(false);
                setSuccessMessage(null);
            }, 1500);

        } catch (err: unknown) {
            const errorObj = err as AxiosError<ApiErrorResponse>;
            setModalError(
                errorObj.response?.data?.detail || 
                (modalMode === 'assign' 
                    ? "No se encontró un usuario con ese correo o ya está asignado."
                    : "Hubo un error al registrar. El correo o nombre de usuario podrían estar en uso.")
            );
        } finally {
            setSubmitting(false);
        }
    };

    const filteredPatients = patients.filter((patient) =>
        patient.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
                <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-400 font-medium text-sm">Cargando pacientes...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl shadow-gray-100 p-6 md:p-10 border border-gray-100">
            {/* Cabecera de la Vista */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b border-gray-100">
                <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-xl font-bold text-gray-800">Gestión de Pacientes</h3>
                            <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-100">
                                {patients.length} total
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">Administra a tus pacientes y realiza nuevas evaluaciones antropométricas.</p>
                    </div>
                </div>
                <button
                    onClick={() => {
                        setModalError(null);
                        setSuccessMessage(null);
                        setShowModal(true);
                    }}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-medium px-5 py-3 rounded-2xl text-sm transition-all duration-200 shadow-lg shadow-emerald-600/25 flex items-center gap-2 shrink-0 active:scale-95"
                >
                    <UserPlus className="w-4 h-4" />
                    <span>Inscribir / Registrar Paciente</span>
                </button>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl text-sm border border-red-200 flex items-center gap-3">
                    <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Barra de búsqueda */}
            {patients.length > 0 && (
                <div className="mb-6 relative">
                    <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o correo electrónico..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:max-w-md pl-11 pr-4 py-3 rounded-2xl bg-gray-50/80 border border-gray-200 text-sm focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                    />
                </div>
            )}

            {/* Listado de Pacientes */}
            {patients.length === 0 ? (
                <div className="text-center py-20 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
                        <Users className="w-8 h-8" />
                    </div>
                    <p className="text-gray-700 font-semibold">Aún no tienes pacientes registrados.</p>
                    <p className="text-sm text-gray-400 mt-1">Asocia uno existente o regístralo para comenzar.</p>
                </div>
            ) : filteredPatients.length === 0 ? (
                <div className="text-center py-12 text-gray-400 text-sm bg-gray-50/50 rounded-2xl">
                    No se encontraron pacientes que coincidan con &quot;{searchTerm}&quot;.
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredPatients.map((patient) => (
                        <div
                            key={patient.id}
                            className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white hover:bg-gray-50/80 border border-gray-100 hover:border-emerald-100 rounded-2xl transition-all duration-200 shadow-sm gap-4 group"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center font-bold text-emerald-700 shrink-0 border border-emerald-100 shadow-sm">
                                    {patient.avatar_url ? (
                                        <img src={patient.avatar_url} alt={patient.username} className="w-full h-full object-cover" />
                                    ) : (
                                        patient.username?.substring(0, 2).toUpperCase() || 'P'
                                    )}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 text-sm md:text-base group-hover:text-emerald-700 transition-colors">
                                        {patient.username}
                                    </h4>
                                    <p className="text-xs text-gray-400 font-medium">{patient.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                                <button
                                    onClick={() => handleOpenHistory(patient.id, patient.username)}
                                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 active:scale-95"
                                >
                                    <History className="w-4 h-4 text-gray-500" />
                                    <span>Historial</span>
                                </button>
                                <button
                                    onClick={() => onSelectPatient(patient.id, patient.username)}
                                    className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all border border-emerald-100 hover:border-emerald-600 shadow-sm flex items-center gap-1.5 active:scale-95"
                                >
                                    <Zap className="w-4 h-4 text-emerald-500 group-hover:text-white" />
                                    <span>Evaluar</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal de Historial */}
            {selectedPatientForHistory && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h4 className="text-lg font-bold text-gray-800">Historial de Evaluaciones</h4>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Paciente: <span className="font-semibold text-emerald-600">{selectedPatientForHistory.name}</span>
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedPatientForHistory(null)}
                                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {loadingHistory ? (
                            <div className="text-center py-12 text-gray-400 text-sm">Cargando evaluaciones...</div>
                        ) : historyAssessments.length === 0 ? (
                            <div className="text-center py-12 text-gray-400 text-sm bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                Este paciente aún no registra evaluaciones antropométricas.
                            </div>
                        ) : (
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-2">
                                        Selecciona una fecha de evaluación:
                                    </label>
                                    <div className="relative">
                                        <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <select
                                            value={selectedAssessmentId || ''}
                                            onChange={(e) => setSelectedAssessmentId(Number(e.target.value))}
                                            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all bg-white font-medium text-gray-700"
                                        >
                                            {historyAssessments.map((item, index) => (
                                                <option key={item.assessment_id} value={item.assessment_id}>
                                                    {index === 0 ? '⭐ [Más reciente] ' : ''}
                                                    {new Date(item.measured_at).toLocaleDateString('es-ES', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100 text-xs text-emerald-800 flex items-start gap-2.5">
                                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    <span>Puedes descargar el reporte en PDF de la evaluación seleccionada o abrir el reporte completo dinámico.</span>
                                </div>

                                <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedPatientForHistory(null)}
                                        className="px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
                                    >
                                        Cerrar
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!selectedAssessmentId}
                                        onClick={async () => {
                                            if (!selectedAssessmentId) return;
                                            try {
                                                const response = await api.get(`/assessments/patient/${selectedPatientForHistory.id}/pdf-report?assessment_id=${selectedAssessmentId}`, {
                                                    responseType: 'blob',
                                                });
                                                const blob = new Blob([response.data], { type: 'application/pdf' });
                                                const url = window.URL.createObjectURL(blob);
                                                const link = document.createElement('a');
                                                link.href = url;
                                                link.setAttribute('download', `Reporte_ISAK_${selectedPatientForHistory.name.replace(/\s+/g, '_')}_${selectedAssessmentId}.pdf`);
                                                document.body.appendChild(link);
                                                link.click();
                                                link.parentNode?.removeChild(link);
                                                window.URL.revokeObjectURL(url);
                                            } catch (err) {
                                                console.error("Error al descargar PDF histórico:", err);
                                                alert("No se pudo descargar el PDF de esta evaluación.");
                                            }
                                        }}
                                        className="px-4 py-2.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-all shadow-sm shadow-rose-600/20 disabled:opacity-50 flex items-center justify-center gap-1.5"
                                    >
                                        <FileText className="w-4 h-4" />
                                        <span>Descargar PDF</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!selectedAssessmentId}
                                        onClick={() => {
                                            if (!selectedAssessmentId) return;
                                            onViewHistory(selectedPatientForHistory.id, selectedPatientForHistory.name);
                                        }}
                                        className="px-4 py-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-sm shadow-emerald-600/20 disabled:opacity-50 flex items-center justify-center gap-1.5"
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

            {/* Modal Combinado (Asociar Existente o Registrar Nuevo) */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl border border-gray-100">
                        
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-lg font-bold text-gray-800">Gestionar Paciente</h4>
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Pestañas de Navegación del Modal */}
                        <div className="flex bg-gray-100 p-1 rounded-2xl mb-5">
                            <button
                                type="button"
                                onClick={() => { setModalMode('assign'); setModalError(null); setSuccessMessage(null); }}
                                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                                    modalMode === 'assign' 
                                        ? 'bg-white text-emerald-700 shadow-sm' 
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                <LinkIcon className="w-3.5 h-3.5" />
                                <span>Ya tiene cuenta</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setModalMode('register'); setModalError(null); setSuccessMessage(null); }}
                                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                                    modalMode === 'register' 
                                        ? 'bg-white text-emerald-700 shadow-sm' 
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Registrar nuevo</span>
                            </button>
                        </div>

                        {modalError && (
                            <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs rounded-xl border border-red-200 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{modalError}</span>
                            </div>
                        )}

                        {successMessage && (
                            <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>{successMessage}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmitModal} className="space-y-4">
                            {modalMode === 'assign' ? (
                                // Vista 1: Asignar usuario existente por email
                                <div>
                                    <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                                        Ingresa el correo electrónico con el que tu paciente ya se registró en la plataforma para asociarlo a tus consultas.
                                    </p>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Correo Electrónico</label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="paciente@correo.com"
                                        value={assignEmail}
                                        onChange={(e) => setAssignEmail(e.target.value)}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                                    />
                                </div>
                            ) : (
                                // Vista 2: Registrar usuario nuevo desde cero
                                <>
                                    <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                                        Crea una cuenta para tu paciente. Podrá iniciar sesión posteriormente con estas credenciales.
                                    </p>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nombre de Usuario</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Ej: juan_perez"
                                            value={regUsername}
                                            onChange={(e) => setRegUsername(e.target.value)}
                                            className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Correo Electrónico</label>
                                        <input
                                            type="email"
                                            required
                                            placeholder="paciente@correo.com"
                                            value={regEmail}
                                            onChange={(e) => setRegEmail(e.target.value)}
                                            className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Contraseña Temporal</label>
                                        <input
                                            type="password"
                                            required
                                            minLength={6}
                                            placeholder="••••••••"
                                            value={regPassword}
                                            onChange={(e) => setRegPassword(e.target.value)}
                                            className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                                        />
                                        <span className="text-[10px] text-gray-400 mt-1 block">Mínimo 6 caracteres.</span>
                                    </div>
                                </>
                            )}

                            <div className="flex justify-end gap-2.5 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-5 py-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-sm shadow-emerald-600/20 disabled:opacity-50"
                                >
                                    {submitting 
                                        ? "Procesando..." 
                                        : modalMode === 'assign' ? "Asociar Paciente" : "Crear y Asociar"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};