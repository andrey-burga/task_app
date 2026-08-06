import React from 'react';

// Interfaz para la sección de diámetros óseos
export interface BreadthsData {
  humerus: number | '';
  femur: number | '';
  wrist: number | '';
  ankle: number | '';
  biacromial: number | '';
  biiliocristal: number | '';
}

interface BreadthsTabProps {
  data: BreadthsData;
  onChange: (data: Partial<BreadthsData>) => void;
}

interface FieldConfig {
  name: keyof BreadthsData;
  label: string;
  required?: boolean;
}

export default function BreadthsTab({ data, onChange }: BreadthsTabProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({ [name]: value === '' ? '' : parseFloat(value) });
  };

  const fields: FieldConfig[] = [
    { name: 'humerus', label: 'Húmero - Biepicondilar (cm) *', required: true },
    { name: 'femur', label: 'Fémur - Biepicondilar (cm) *', required: true },
    { name: 'wrist', label: 'Muñeca - Estiloideo (cm)' },
    { name: 'ankle', label: 'Tobillo - Bimaléolar (cm)' },
    { name: 'biacromial', label: 'Biacromial / Hombros (cm)' },
    { name: 'biiliocristal', label: 'Bicrestal / Cadera ósea (cm)' },
  ];

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-4">Diámetros Óseos / Anchuras (cm)</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(field => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700">{field.label}</label>
            <input
              type="number"
              step="0.1"
              name={field.name}
              required={field.required}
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