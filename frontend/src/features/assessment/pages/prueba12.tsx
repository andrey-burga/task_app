import { useEffect, useState } from 'react';
import { api } from '../../../api/client';
import type { Assessment } from './skin-fold.utils';
import { SKINFOLD_METADATA, getSkinfoldColor } from './skin-fold.utils';
import body3DImage from '../../../assets/body-3d-model..png'; // Cambia la ruta a tu imagen

export interface PatientBodyMapProps {
  patientId: string | number;
}

// Coordenadas fijas porcentuales sobre la imagen 3D
const SKINFOLD_POSITIONS: Record<string, { top: string; left: string }> = {
  chest: { top: '24%', left: '42%' },
  biceps: { top: '30%', left: '32%' },
  abdominal: { top: '39%', left: '47%' },
  suprailiac: { top: '45%', left: '42%' },
  thigh: { top: '61%', left: '43%' },
  calf: { top: '78%', left: '43%' },
  subscapular: { top: '27%', left: '88%' }, // Vista posterior
  triceps: { top: '33%', left: '80%' },     // Vista posterior
};

export default function PatientBodyMap({ patientId }: PatientBodyMapProps) {
  const [latestAssessment, setLatestAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSkinfold, setActiveSkinfold] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await api.get<Assessment[] | { data: Assessment[] }>(`/assessments/patient/${patientId}`);
        
        let data: Assessment[] = [];
        if (Array.isArray(response)) {
          data = response;
        } else if (response && typeof response === 'object' && 'data' in response && Array.isArray(response.data)) {
          data = response.data;
        }

        if (data.length > 0) {
          setLatestAssessment(data[data.length - 1]);
        }
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Error al cargar el historial';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [patientId]);

  if (loading) return <p style={{ padding: '1rem' }}>Cargando mapa corporal 3D...</p>;
  if (error) return <p style={{ padding: '1rem', color: '#dc2626' }}>Error: {error}</p>;
  if (!latestAssessment || !latestAssessment.skinfolds) {
    return <p style={{ padding: '1rem' }}>No hay datos de pliegues registrados.</p>;
  }

  const { skinfolds } = latestAssessment;

  return (
    <div style={{ display: 'flex', gap: '2rem', fontFamily: 'sans-serif', padding: '1.5rem', flexWrap: 'wrap' }}>
      
      {/* Contenedor del Mapa 3D */}
      <div style={{ flex: '0 0 380px', background: '#0f172a', borderRadius: '16px', padding: '1.25rem', color: '#fff', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)' }}>
        <h3 style={{ margin: '0 0 0.25rem 0', color: '#f8fafc', textAlign: 'center' }}>Mapa Corporal 3D</h3>
        <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '1rem', textAlign: 'center' }}>
          Análisis de composición antropométrica
        </p>

        {/* Lienzo de la Imagen + Pines Superpuestos */}
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: '12px' }}>
          <img 
            src={body3DImage} 
            alt="Modelo 3D Humano" 
            style={{ width: '100%', display: 'block', objectFit: 'contain' }}
          />

          {/* Renderizado de pines hiperrealistas */}
          {Object.keys(SKINFOLD_METADATA).map((key) => {
            const pos = SKINFOLD_POSITIONS[key];
            if (!pos) return null;

            const val = skinfolds[key];
            const color = getSkinfoldColor(val);
            const isHovered = activeSkinfold === key;

            return (
              <div
                key={key}
                onMouseEnter={() => setActiveSkinfold(key)}
                onMouseLeave={() => setActiveSkinfold(null)}
                style={{
                  position: 'absolute',
                  top: pos.top,
                  left: pos.left,
                  transform: `translate(-50%, -50%) scale(${isHovered ? 1.25 : 1})`,
                  cursor: 'pointer',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  zIndex: isHovered ? 10 : 2
                }}
              >
                {/* Pin con efecto Glow y pulso */}
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: color,
                    border: '3px solid #ffffff',
                    boxShadow: isHovered ? `0 0 15px ${color}` : '0 2px 8px rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff' }} />
                </div>

                {/* Tooltip interactivo al hacer hover */}
                {isHovered && (
                  <div style={{
                    position: 'absolute',
                    bottom: '120%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(15, 23, 42, 0.95)',
                    color: '#fff',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    border: '1px solid #334155',
                    pointerEvents: 'none'
                  }}>
                    <strong>{SKINFOLD_METADATA[key].name}:</strong> {val !== undefined ? `${val} mm` : 'N/D'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabla/Lista Lateral de Pliegues */}
      <div style={{ flex: '1 1 300px', minWidth: '280px' }}>
        <h3 style={{ marginTop: 0, color: '#1e293b' }}>Resultados de Pliegues Cutáneos (mm)</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem', marginTop: '1rem' }}>
          {Object.entries(SKINFOLD_METADATA).map(([key, meta]) => {
            const value = skinfolds[key];
            const isHovered = activeSkinfold === key;

            return (
              <div
                key={key}
                onMouseEnter={() => setActiveSkinfold(key)}
                onMouseLeave={() => setActiveSkinfold(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.8rem',
                  borderRadius: '8px',
                  background: isHovered ? '#f1f5f9' : '#fff',
                  border: isHovered ? '2px solid #3b82f6' : '1px solid #e2e8f0',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: getSkinfoldColor(value),
                      display: 'inline-block'
                    }}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '14px', color: '#334155' }}>{meta.name}</strong>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>Vista {meta.view}</span>
                  </div>
                </div>

                <span style={{ fontSize: '15px', fontWeight: 600, color: '#0f172a' }}>
                  {value !== undefined ? `${value} mm` : 'N/D'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Leyenda */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} /> Normal (&lt;15mm)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }} /> Moderado (15-30mm)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} /> Elevado (&gt;30mm)
          </span>
        </div>

        <small style={{ color: '#64748b', display: 'block', marginTop: '1rem' }}>
          Fecha de medición: {new Date(latestAssessment.measured_at).toLocaleDateString()}
        </small>
      </div>

    </div>
  );
}