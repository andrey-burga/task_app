import React from 'react';
import { type EquipmentSelection } from '../types/assessment';

interface EquipmentTabProps {
  equipment: EquipmentSelection;
  onChange: (equipment: EquipmentSelection) => void;
  onNext: () => void;
}

export const EquipmentTab: React.FC<EquipmentTabProps> = ({ equipment, onChange, onNext }) => {
  const toggleEquipment = (key: keyof EquipmentSelection) => {
    onChange({ ...equipment, [key]: !equipment[key] });
  };

  const items = [
    { key: 'hasScale', label: 'Báscula / Peso', desc: 'Permite registrar peso corporal' },
    { key: 'hasStadiometer', label: 'Tallímetro / Estadiómetro', desc: 'Permite registrar talla / estatura' },
    { key: 'hasSkinfoldCaliper', label: 'Plicómetro / Adipómetro', desc: 'Habilita medición de pliegues cutáneos (ISAK)' },
    { key: 'hasAnthropometricTape', label: 'Cinta Antropométrica', desc: 'Habilita medición de perímetros musculares y corporales' },
    { key: 'hasPachymeter', label: 'Paquímetro / Calibre Óseo', desc: 'Habilita medición de diámetros óseos' },
    { key: 'hasBia', label: 'Báscula de Bioimpedancia (BIA)', desc: 'Para análisis de composición corporal eléctrica' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Selección de Equipamiento Disponible</h3>
        <p className="text-sm text-gray-500">
          Marque los instrumentos con los que cuenta en esta consulta. Las pestañas del formulario se ocultarán o mostrarán automáticamente.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => {
          const isChecked = equipment[item.key as keyof EquipmentSelection];
          return (
            <label
              key={item.key}
              className={`flex items-start p-4 border rounded-xl cursor-pointer transition-all ${
                isChecked
                  ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleEquipment(item.key as keyof EquipmentSelection)}
                className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
              />
              <div className="ml-3">
                <span className="block text-sm font-medium text-gray-900">{item.label}</span>
                <span className="block text-xs text-gray-500 mt-0.5">{item.desc}</span>
              </div>
            </label>
          );
        })}
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onNext}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors shadow"
        >
          Continuar a la evaluación →
        </button>
      </div>
    </div>
  );
};