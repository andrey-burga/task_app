import React, { useState, useEffect } from 'react';
import { api } from '../../../api/client';
import { Calendar, Clock, ArrowRight, FileText, Sparkles } from 'lucide-react';

interface ScheduledAppointment {
    id: number;
    patientId: number | string;
    patientName: string;
    nextVisit: string;
    notes?: string;
}

interface Assessment {
    id: number;
    next_visit?: string;
    recommendations?: string;
    notes?: string;
}

export const ScheduleView: React.FC<{ onSelectPatient: (patientId: number | string, patientName: string) => void }> = ({ onSelectPatient }) => {
    const [appointments, setAppointments] = useState<ScheduledAppointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                setLoading(true);
                const response = await api.get('/assessments/nutritionist/my-patients');
                const patients = response.data;

                const allAppointments: ScheduledAppointment[] = [];

                for (const patient of patients) {
                    try {
                        const assessRes = await api.get(`/assessments/patient/${patient.id}`);
                        const assessments = assessRes.data;

                        if (assessments && assessments.length > 0) {
                            const latestWithNextVisit = assessments.find((a: Assessment) => a.next_visit);

                            if (latestWithNextVisit && latestWithNextVisit.next_visit) {
                                const visitDate = new Date(latestWithNextVisit.next_visit);
                                if (visitDate >= new Date()) {
                                    allAppointments.push({
                                        id: latestWithNextVisit.id,
                                        patientId: patient.id,
                                        patientName: patient.first_name ? `${patient.first_name} ${patient.last_name || ''}` : patient.username,
                                        nextVisit: latestWithNextVisit.next_visit,
                                        notes: latestWithNextVisit.recommendations || latestWithNextVisit.notes
                                    });
                                }
                            }
                        }
                    } catch (err) {
                        console.error(`Error al cargar evaluaciones del paciente ${patient.id}`, err);
                    }
                }

                allAppointments.sort((a, b) => new Date(a.nextVisit).getTime() - new Date(b.nextVisit).getTime());
                setAppointments(allAppointments);
            } catch (err) {
                console.error("Error al cargar la agenda de mis pacientes:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAppointments();
    }, []);

    if (loading) {
        return (
            <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-200 p-16 text-center text-gray-400 flex flex-col items-center justify-center">
                <div className="animate-spin w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full mb-4 shadow-sm"></div>
                <p className="text-sm font-medium text-gray-600">Cargando agenda de citas...</p>
            </div>
        );
    }

    return (
        <div className="w-full bg-white rounded-2xl shadow-sm p-6 lg:p-10 border border-gray-200 space-y-6">
            {/* Cabecera */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
                        <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 tracking-tight">Agenda y Próximas Citas</h3>
                        <p className="text-xs text-gray-400 mt-0.5">Calculado automáticamente desde las evaluaciones de tus pacientes</p>
                    </div>
                </div>
                <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-700 font-semibold px-4 py-2 rounded-xl text-xs border border-emerald-100 self-start sm:self-auto">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{appointments.length} cita(s) programada(s)</span>
                </div>
            </div>

            {/* Listado de Citas */}
            {appointments.length === 0 ? (
                <div className="text-center py-16 bg-gray-50/60 rounded-2xl border border-dashed border-gray-200">
                    <div className="w-14 h-14 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
                        <Calendar className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-gray-700">No hay citas próximas agendadas</p>
                    <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                        Asegúrate de rellenar el campo "Próxima Visita" al finalizar una evaluación para que aparezca aquí.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {appointments.map((item) => {
                        const dateFormatted = new Date(item.nextVisit).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                        });
                        const timeFormatted = new Date(item.nextVisit).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                        return (
                            <div
                                key={item.id}
                                className="group flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl border border-gray-200/80 bg-white hover:border-emerald-300 hover:shadow-md transition-all duration-300 gap-4"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-base shadow-sm shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                        {item.patientName.charAt(0)}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center space-x-2">
                                            <h4 className="font-bold text-gray-800 text-base">{item.patientName}</h4>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-emerald-700 font-medium">
                                            <span className="inline-flex items-center capitalize">
                                                <Calendar className="w-3.5 h-3.5 mr-1" />
                                                {dateFormatted}
                                            </span>
                                            <span className="inline-flex items-center">
                                                <Clock className="w-3.5 h-3.5 mr-1" />
                                                {timeFormatted}
                                            </span>
                                        </div>
                                        {item.notes && (
                                            <p className="text-xs text-gray-500 mt-2 line-clamp-1 flex items-center bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                <FileText className="w-3.5 h-3.5 mr-1.5 text-gray-400 shrink-0" />
                                                <span className="font-medium text-gray-700 mr-1">Nota:</span> {item.notes}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => onSelectPatient(item.patientId, item.patientName)}
                                    className="inline-flex items-center justify-center space-x-2 bg-gray-50 hover:bg-emerald-600 hover:text-white text-gray-700 border border-gray-200 text-xs font-semibold px-5 py-2.5 rounded-xl transition-all self-end md:self-center shadow-2xs group-hover:border-emerald-500"
                                >
                                    <span>Ver Paciente</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};