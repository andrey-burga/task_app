import React, { useState, useEffect } from 'react';
import { api } from '../../../api/client';
import { Calendar, Clock, ArrowRight, FileText } from 'lucide-react';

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

export const ScheduleView: React.FC<{
  onSelectPatient: (patientId: number | string, patientName: string) => void;
}> = ({ onSelectPatient }) => {
  const [appointments, setAppointments] = useState<ScheduledAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        const response = await api.get('/assessments/nutritionist/my-patients');
        const raw = response.data;
        const patients = Array.isArray(raw) ? raw : raw?.patients || raw?.data || [];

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
                    patientName: patient.first_name
                      ? `${patient.first_name} ${patient.last_name || ''}`.trim()
                      : patient.username,
                    nextVisit: latestWithNextVisit.next_visit,
                    notes: latestWithNextVisit.recommendations || latestWithNextVisit.notes,
                  });
                }
              }
            }
          } catch {
            // Skip patient assessments fetch error gracefully
          }
        }

        allAppointments.sort(
          (a, b) => new Date(a.nextVisit).getTime() - new Date(b.nextVisit).getTime()
        );
        setAppointments(allAppointments);
      } catch {
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };

    void fetchAppointments();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-14 text-center text-slate-500 text-sm">
        Cargando agenda de seguimiento...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Agenda y Próximas Citas</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sincronizado automáticamente con las fechas de próxima visita ISAK
            </p>
          </div>
        </div>
        <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3.5 py-2 rounded-xl tabular-nums self-start sm:self-auto">
          {appointments.length} cita(s) programada(s)
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-14 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
          <Calendar className="w-7 h-7 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-800">No hay citas próximas agendadas</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Define una fecha en el campo &ldquo;Próxima Visita&rdquo; dentro de una evaluación ISAK para programarla aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {appointments.map((item) => {
            const dateFormatted = new Date(item.nextVisit).toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });
            const timeFormatted = new Date(item.nextVisit).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border border-slate-200/80 bg-white hover:border-emerald-300 hover:bg-slate-50/40 transition-colors gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                    {item.patientName.charAt(0).toUpperCase()}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h4 className="font-semibold text-slate-900 text-sm truncate">
                      {item.patientName}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-emerald-700 font-medium tabular-nums">
                      <span className="inline-flex items-center capitalize">
                        <Calendar className="w-3.5 h-3.5 mr-1.5" />
                        {dateFormatted}
                      </span>
                      <span className="inline-flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                        {timeFormatted}
                      </span>
                    </div>
                    {item.notes && (
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-1 flex items-center">
                        <FileText className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                        <span className="truncate">{item.notes}</span>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPatient(item.patientId, item.patientName)}
                  className="inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 text-xs font-semibold px-4 py-2 rounded-xl transition-colors self-end md:self-center shrink-0 cursor-pointer"
                >
                  <span>Abrir Estudio</span>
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