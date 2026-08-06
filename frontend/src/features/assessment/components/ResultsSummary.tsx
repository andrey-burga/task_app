import MetricCard from '../../home/components/MetricCard';
// Interfaz que mapea exactamente el modelo AssessmentResult de SQLAlchemy
export interface AssessmentResultData {
  bmi?: number | null;
  body_density?: number | null;
  body_fat_percentage?: number | null;
  fat_mass?: number | null;
  lean_mass?: number | null;
  skeletal_muscle_mass?: number | null;
  bone_mass?: number | null;
  residual_mass?: number | null;
  skin_mass?: number | null;
  ffmi?: number | null;
  fmi?: number | null;
  bmr?: number | null;
  tdee?: number | null;
  ideal_weight?: number | null;
  visceral_fat?: number | null;
  body_age?: number | null;
  metabolic_age?: number | null;
  somatotype?: string | null;
}

interface ResultsSummaryProps {
  results: AssessmentResultData | null;
}



export default function ResultsSummary({ results }: ResultsSummaryProps) {
  if (!results) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No hay resultados calculados disponibles todavía.</p>
      </div>
    );
  }

  // Tarjeta auxiliar para mostrar cada métrica con su unidad


  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h3 className="text-lg font-medium text-gray-900">Resumen de Composición Corporal y Resultados</h3>
        <p className="text-sm text-gray-500">Métricas clave calculadas a partir de la evaluación antropométrica.</p>
      </div>

      {/* Métricas Principales */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Composición Corporal General</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricCard title="IMC (Índice de Masa Corporal)" value={results.bmi} unit="kg/m²" />
          <MetricCard title="% Grasa Corporal" value={results.body_fat_percentage} unit="%" highlight={true} />
          <MetricCard title="Masa Grasa" value={results.fat_mass} unit="kg" />
          <MetricCard title="Masa Libre de Grasa" value={results.lean_mass} unit="kg" />
          <MetricCard title="Densidad Corporal" value={results.body_density} unit="g/cm³" />
          <MetricCard title="Somatotipo" value={results.somatotype} unit="" />
        </div>
      </div>

      {/* Fraccionamiento Antropométrico Avanzado */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Fraccionamiento de Masas (ISAK)</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Masa Muscular Esquelética" value={results.skeletal_muscle_mass} unit="kg" />
          <MetricCard title="Masa Ósea" value={results.bone_mass} unit="kg" />
          <MetricCard title="Masa Residual" value={results.residual_mass} unit="kg" />
          <MetricCard title="Masa de la Piel" value={results.skin_mass} unit="kg" />
        </div>
      </div>

      {/* Índices, Gasto Energético y Clínicos */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Metabolismo y Parámetros Clínicos</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricCard title="Tasa Metabólica Basal (BMR)" value={results.bmr} unit="kcal" />
          <MetricCard title="Gasto Energético Total (TDEE)" value={results.tdee} unit="kcal" />
          <MetricCard title="Peso Ideal Estimado" value={results.ideal_weight} unit="kg" />
          <MetricCard title="FFMI (Índice Masa Libre Grasa)" value={results.ffmi} unit="kg/m²" />
          <MetricCard title="FMI (Índice Masa Grasa)" value={results.fmi} unit="kg/m²" />
          <MetricCard title="Grasa Visceral" value={results.visceral_fat} unit="" />
          <MetricCard title="Edad Metabólica" value={results.metabolic_age} unit="años" />
        </div>
      </div>
    </div>
  );
}