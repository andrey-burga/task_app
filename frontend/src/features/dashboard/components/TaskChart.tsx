import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts"

interface TaskChartProps {
  total: number
  completed: number
  pending: number
}

const COLORS = [
  "#22c55e", // Verde para completadas
  "#f97316"  // Naranja para pendientes (cambiado de rojo por psicología de color de "en proceso")
]

export default function TaskChart({ completed, pending }: TaskChartProps) {
  // El arreglo data DEBE estar dentro del componente para poder usar las props
  const data = [
    { name: "Completadas", value: completed },
    { name: "Pendientes", value: pending }
  ]

  // Si no hay tareas, evitamos que el gráfico se renderice vacío o roto
  const hasData = completed > 0 || pending > 0

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex flex-col h-[380px]">
      <h2 className="text-base font-semibold text-gray-800 mb-2">
        Estado de tareas
      </h2>

      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}  
                outerRadius={90}
                paddingAngle={4}   
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Legend 
                iconType="circle" 
                layout="horizontal" 
                verticalAlign="bottom" 
                align="center"
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-sm text-gray-400 flex flex-col items-center justify-center">
            <p>No hay datos suficientes</p>
            <p className="text-xs text-gray-300">Crea o completa una tarea</p>
          </div>
        )}
      </div>
    </div>
  )
}