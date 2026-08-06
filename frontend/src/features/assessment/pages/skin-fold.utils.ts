export interface Skinfolds {
  triceps?: number;
  biceps?: number;
  subscapular?: number;
  suprailiac?: number;
  abdominal?: number;
  chest?: number;
  thigh?: number;
  calf?: number;
  [key: string]: number | undefined;
}

export interface Assessment {
  id?: string;
  measured_at: string;
  skinfolds: Skinfolds;
}

export const SKINFOLD_METADATA: Record<string, { name: string; view: 'Frontal' | 'Posterior' }> = {
  triceps: { name: 'Tríceps', view: 'Posterior' },
  biceps: { name: 'Bíceps', view: 'Frontal' },
  subscapular: { name: 'Subescapular', view: 'Posterior' },
  suprailiac: { name: 'Suprailíaco', view: 'Frontal' },
  abdominal: { name: 'Abdominal', view: 'Frontal' },
  chest: { name: 'Pectoral', view: 'Frontal' },
  thigh: { name: 'Muslo Medial', view: 'Frontal' },
  calf: { name: 'Pantorrilla', view: 'Frontal' },
};

export const getSkinfoldColor = (value?: number): string => {
  if (value === undefined || value === null) return '#d1d5db';
  if (value > 30) return '#ef4444';
  if (value > 15) return '#f59e0b';
  return '#10b981';
};