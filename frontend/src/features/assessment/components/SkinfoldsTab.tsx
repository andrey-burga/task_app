import React from 'react';

// Interfaz para la sección de pliegues cutáneos
export interface SkinfoldsData {
  triceps: number | '';
  biceps: number | '';
  subscapular: number | '';
  chest: number | '';
  axilla: number | '';
  iliac_crest: number | '';
  suprailiac: number | '';
  abdominal: number | '';
  thigh: number | '';
  calf: number | '';
}

interface SkinfoldsTabProps {
  data: SkinfoldsData;
  onChange: (data: Partial<SkinfoldsData>) => void;
}

interface FieldConfig {
  name: keyof SkinfoldsData;
  label: string;
}

export default function SkinfoldsTab({ data, onChange }: SkinfoldsTabProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({ [name]: value === '' ? '' : parseFloat(value) });
  };

  const fields: FieldConfig[] = [
    { name: 'triceps', label: 'Tríceps (mm)' },
    { name: 'biceps', label: 'Bíceps (mm)' },
    { name: 'subscapular', label: 'Subescapular (mm)' },
    { name: 'chest', label: 'Pecho / Tórax (mm)' },
    { name: 'axilla', label: 'Axilar (mm)' },
    { name: 'iliac_crest', label: 'Cresta Ilíaca (mm)' },
    { name: 'suprailiac', label: 'Supraespinal / Suprailiaco (mm)' },
    { name: 'abdominal', label: 'Abdominal (mm)' },
    { name: 'thigh', label: 'Muslo Anterior (mm)' },
    { name: 'calf', label: 'Pantorrilla Medial (mm)' },
  ];

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-4">Pliegues Cutáneos (Protocolo ISAK)</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map(field => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700">{field.label}</label>
            <input
              type="number"
              step="0.1"
              name={field.name}
              value={data[field.name]}
              onChange={handleChange}
              placeholder="0.0"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}