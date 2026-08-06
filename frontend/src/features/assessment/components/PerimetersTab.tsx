import React from 'react';

// Interfaz para la sección de perímetros y circunferencias
export interface PerimetersData {
  neck: number | '';
  shoulder: number | '';
  chest: number | '';
  waist: number | '';
  abdomen: number | '';
  hip: number | '';
  arm_relaxed: number | '';
  arm_flexed: number | '';
  forearm: number | '';
  thigh: number | '';
  calf: number | '';
}

interface PerimetersTabProps {
  data: PerimetersData;
  onChange: (data: Partial<PerimetersData>) => void;
}

interface FieldConfig {
  name: keyof PerimetersData;
  label: string;
}

export default function PerimetersTab({ data, onChange }: PerimetersTabProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({ [name]: value === '' ? '' : parseFloat(value) });
  };

  const fields: FieldConfig[] = [
    { name: 'neck', label: 'Cuello (cm)' },
    { name: 'shoulder', label: 'Hombros (cm)' },
    { name: 'chest', label: 'Tórax (cm)' },
    { name: 'waist', label: 'Cintura (cm)' },
    { name: 'abdomen', label: 'Abdomen (cm)' },
    { name: 'hip', label: 'Cadera (cm)' },
    { name: 'arm_relaxed', label: 'Brazo Relajado (cm)' },
    { name: 'arm_flexed', label: 'Brazo Contraído / Flexionado (cm)' },
    { name: 'forearm', label: 'Antebrazo (cm)' },
    { name: 'thigh', label: 'Muslo Medio (cm)' },
    { name: 'calf', label: 'Pantorrilla / PANT (cm)' },
  ];

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-4">Circunferencias / Perímetros (cm)</h3>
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