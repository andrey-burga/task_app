import React, { useState, useEffect } from 'react';
import { api } from '../../../api/client';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { 
  ArrowLeft, 
  Plus, 
  Activity, 
  Scale, 
  Calendar, 
  TrendingUp, 
  ClipboardList, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  Heart, 
  AlertCircle 
} from 'lucide-react';

import type { PatientDetailViewProps } from '../types/nutritional';
import type { Assessment } from '../../assessment/types/assessment';
export const PatientDetailView: React.FC<PatientDetailViewProps> = ({
  patientId,
  patientName,
  onBack,
  onNewAssessment,
}) => {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/assessments/patient/${patientId}`);
        setAssessments(response.data);
        if (response.data.length > 0) {
          setExpandedId(response.data[0].id);
        }
        setError(null);
      } catch (err) {
        console.error("Error al cargar el historial del paciente:", err);
        setError("No se pudo obtener el historial clínico del paciente.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [patientId]);

  const toggleExpand = (id: number) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const latestAssessment = assessments[0];

  // Preparamos los datos ordenados cronológicamente para la gráfica (de más antiguo a más reciente)
  const chartData = [...assessments]
    .reverse()
    .map((item, index) => ({
      consulta: `#${index + 1}`,
      fecha: item.measured_at 
        ? new Date(item.measured_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) 
        : `Cita ${index + 1}`,
      peso: item.measurements?.weight || 0,
      estatura: item.measurements?.height || 0,
    }));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. Header Principal */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2.5 hover:bg-gray-100 rounded-xl transition text-gray-500 hover:text-gray-800 flex items-center justify-center border border-gray-200"
            title="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 font-bold text-lg flex items-center justify-center border border-emerald-200 shadow-xs">
              {patientName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{patientName}</h1>
              <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Paciente Activo • ID #{patientId}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNewAssessment(patientId, patientName)}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Evaluación</span>
        </button>
      </div>

      {/* 2. Resumen Estadístico (KPIs) */}
      {!loading && assessments.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-2xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">Total Consultas</p>
              <p className="text-xl font-bold text-gray-800">{assessments.length}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-2xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">Último Peso</p>
              <p className="text-xl font-bold text-gray-800">
                {latestAssessment?.measurements?.weight ? `${latestAssessment.measurements.weight} kg` : 'N/A'}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-2xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">Última Evaluación</p>
              <p className="text-sm font-bold text-gray-800">
                {latestAssessment?.measured_at
                  ? new Date(latestAssessment.measured_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
                  : 'Reciente'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 📈 3. Gráfica de Evolución Histórica */}
      {!loading && assessments.length > 1 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" /> Curva de Evolución de Peso (kg)
            </h3>
            <span className="text-xs text-gray-400">Histórico de consultas</span>
          </div>
          
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="fecha" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`${value} kg`, 'Peso']}
                />
                <Line 
                  type="monotone" 
                  dataKey="peso" 
                  stroke="#059669" 
                  strokeWidth={3} 
                  dot={{ fill: '#059669', strokeWidth: 2, r: 5 }} 
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Estado de Carga y Error */}
      {loading && (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-3"></div>
          Cargando historial clínico...
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-sm border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4. Lista de Evaluaciones (Timeline / Acordeón) */}
      {!loading && assessments.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 p-8 shadow-2xs">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
            <ClipboardList className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">Sin historial disponible</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
            Este paciente aún no registra evaluaciones antropométricas en la plataforma.
          </p>
          <button
            onClick={() => onNewAssessment(patientId, patientName)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition shadow-sm"
          >
            Realizar Primera Evaluación
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-gray-800 px-1 flex items-center justify-between">
            <span>Historial Cronológico</span>
            <span className="text-xs font-normal text-gray-400">{assessments.length} registro(s)</span>
          </h2>

          {assessments.map((item, index) => {
            const isExpanded = expandedId === item.id;
            const dateFormatted = item.measured_at
              ? new Date(item.measured_at).toLocaleDateString('es-ES', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
              : 'Fecha no registrada';

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isExpanded ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500/20' : 'border-gray-200 hover:border-gray-300 shadow-2xs'
                }`}
              >
                {/* Cabecera de la tarjeta */}
                <div
                  onClick={() => toggleExpand(item.id)}
                  className="p-5 cursor-pointer flex items-center justify-between gap-4 select-none bg-white hover:bg-gray-50/50 transition"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-lg">
                      #{assessments.length - index}
                    </span>
                    <div>
                      <h4 className="font-bold text-gray-800 text-base capitalize">{dateFormatted}</h4>
                      <p className="text-xs text-gray-400">
                        {item.measured_at ? new Date(item.measured_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </p>
                    </div>
                  </div>

                  {/* Resumen rápido de la tarjeta colapsada */}
                  <div className="flex items-center gap-6">
                    {item.measurements && (
                      <div className="hidden md:flex items-center gap-4 text-xs">
                        <span className="bg-gray-100 px-2.5 py-1 rounded-md text-gray-700">
                          <strong>Peso:</strong> {item.measurements.weight} kg
                        </span>
                        <span className="bg-gray-100 px-2.5 py-1 rounded-md text-gray-700">
                          <strong>Talla:</strong> {item.measurements.height} cm
                        </span>
                      </div>
                    )}
                    <span className="text-gray-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </span>
                  </div>
                </div>

                {/* Contenido Detallado Expandible */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/30 space-y-4">
                    {item.measurements && (
                      <div>
                        <h5 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Mediciones Básicas</h5>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="bg-white p-3 rounded-xl border border-gray-100">
                            <span className="text-xs text-gray-400 block">Peso</span>
                            <span className="font-bold text-gray-800">{item.measurements.weight} kg</span>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-gray-100">
                            <span className="text-xs text-gray-400 block">Estatura</span>
                            <span className="font-bold text-gray-800">{item.measurements.height} cm</span>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-gray-100">
                            <span className="text-xs text-gray-400 block">Frec. Cardíaca</span>
                            <span className="font-bold text-gray-800">{item.measurements.heart_rate ?? '—'} ppm</span>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-gray-100">
                            <span className="text-xs text-gray-400 block">Presión</span>
                            <span className="font-bold text-gray-800">
                              {item.measurements.systolic_pressure && item.measurements.diastolic_pressure
                                ? `${item.measurements.systolic_pressure}/${item.measurements.diastolic_pressure}`
                                : '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {(item.notes || item.recommendations) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {item.notes && (
                          <div className="bg-amber-50/60 border border-amber-200/60 p-3.5 rounded-xl text-xs text-amber-900">
                            <strong className="block font-bold mb-1 text-amber-800 flex items-center gap-1.5">
                              <FileText className="w-4 h-4" /> Notas Clínicas:
                            </strong>
                            <p className="leading-relaxed">{item.notes}</p>
                          </div>
                        )}
                        {item.recommendations && (
                          <div className="bg-emerald-50/60 border border-emerald-200/60 p-3.5 rounded-xl text-xs text-emerald-900">
                            <strong className="block font-bold mb-1 text-emerald-800 flex items-center gap-1.5">
                              <Heart className="w-4 h-4" /> Recomendaciones:
                            </strong>
                            <p className="leading-relaxed">{item.recommendations}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};