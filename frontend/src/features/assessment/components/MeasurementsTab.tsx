import React from 'react';

// Interfaz para la sección de mediciones básicas y vitales
export interface MeasurementsData {
  weight: number | '';
  height: number | '';
  heart_rate: number | '';
  systolic_pressure: number | '';
  diastolic_pressure: number | '';
  [key: string]: number | ''; // Permite indexación dinámica
}

interface MeasurementsTabProps {
  data: MeasurementsData;
  onChange: (data: Partial<MeasurementsData>) => void;
}

export default function MeasurementsTab({ data, onChange }: MeasurementsTabProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({ [name]: value === '' ? '' : parseFloat(value) });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Antropometría Básica</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Peso (kg) *</label>
            <input
              type="number"
              step="0.01"
              name="weight"
              required
              value={data.weight}
              onChange={handleChange}
              placeholder="0.00"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Talla / Estatura (cm) *</label>
            <input
              type="number"
              step="0.1"
              name="height"
              required
              value={data.height}
              onChange={handleChange}
              placeholder="0.0"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Signos Vitales Clínicos</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Frecuencia Cardiaca (lpm)</label>
            <input
              type="number"
              name="heart_rate"
              value={data.heart_rate}
              onChange={handleChange}
              placeholder="72"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Presión Sistólica (mmHg)</label>
            <input
              type="number"
              name="systolic_pressure"
              value={data.systolic_pressure}
              onChange={handleChange}
              placeholder="120"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Presión Diastólica (mmHg)</label>
            <input
              type="number"
              name="diastolic_pressure"
              value={data.diastolic_pressure}
              onChange={handleChange}
              placeholder="80"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}