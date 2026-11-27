import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveUserProfile } from "../services/profileService";
import type { UserProfileCreate } from "../services/profileService";

export default function ProfileSetupPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados para cada uno de los campos requeridos por tu backend
  const [age, setAge] = useState<number | "">("");
  const [weight, setWeight] = useState<number | "">("");
  const [height, setHeight] = useState<number | "">("");
  const [sex, setSex] = useState<string>("male");
  const [activityLevel, setActivityLevel] = useState<string>("sedentario");
  const [goal, setGoal] = useState<string>("maintenance");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Validación básica para asegurar que se ingresaron los números
    if (!age || !weight || !height) {
      setError("Por favor, completa todos los campos numéricos.");
      return;
    }

    setLoading(true);

    const profileData: UserProfileCreate = {
      age: Number(age),
      weight: Number(weight),
      height: Number(height),
      sex,
      activity_level: activityLevel,
      goal,
    };

    try {
      // 1. Enviamos los datos físicos al backend (este calculará los macros)
      await saveUserProfile(profileData);

      // 2. Con las metas guardadas, mandamos al usuario al Centro de Control
      navigate("/dashboard");
    } catch (err: unknown) {
      console.error(err);
      const errorObj = err as { response?: { data?: { detail?: string } }; message?: string };
      setError(
        errorObj.response?.data?.detail ||
        errorObj.message ||
        "Hubo un error al guardar tu perfil. Inténtalo de nuevo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-50 px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-gray-100"
      >
        <div className="text-center mb-2">
          <h2 className="text-2xl font-bold text-gray-800">¡Configura tu Perfil!</h2>
          <p className="text-sm text-gray-500 mt-1">
            Necesitamos estos datos para calcular tus calorías y macros automáticamente.
          </p>
        </div>

        {/* Alerta de Error */}
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg font-medium">
            {error}
          </div>
        )}

        {/* Fila: Edad, Peso y Altura */}
        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Edad</label>
            <input
              type="number"
              min="1"
              max="120"
              className="border border-gray-300 rounded-lg p-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Años"
              value={age}
              onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Peso (kg)</label>
            <input
              type="number"
              step="0.1"
              min="10"
              className="border border-gray-300 rounded-lg p-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Ej: 75"
              value={weight}
              onChange={(e) => setWeight(e.target.value === "" ? "" : Number(e.target.value))}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Altura (cm)</label>
            <input
              type="number"
              min="50"
              className="border border-gray-300 rounded-lg p-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Ej: 175"
              value={height}
              onChange={(e) => setHeight(e.target.value === "" ? "" : Number(e.target.value))}
              required
            />
          </div>
        </div>

        {/* Selector: Sexo */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Sexo Biológico</label>
          <select
            className="border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            value={sex}
            onChange={(e) => setSex(e.target.value)}
          >
            <option value="male">Masculino</option>
            <option value="female">Femenino</option>
          </select>
        </div>

        {/* Selector: Nivel de Actividad */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Nivel de Actividad</label>
          <select
            className="border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value)}
          >
            <option value="sedentario">Sedentario (Poco o nada de ejercicio)</option>
            <option value="ligero">Ligero (Ejercicio 1-3 días/semana)</option>
            <option value="moderado">Moderado (Ejercicio 3-5 días/semana)</option>
            <option value="activo">Activo (Ejercicio 6-7 días/semana)</option>
            <option value="muy_activo">Muy Activo (Entrenamientos dobles o atleta)</option>
          </select>
        </div>

        {/* Selector: Objetivo */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Objetivo Personal</label>
          <select
            className="border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          >
            <option value="fat_loss">Pérdida de Grasa</option>
            <option value="muscle_gain">Ganancia Muscular</option>
            <option value="maintenance">Mantenimiento</option>
            <option value="recomposition">Recomposición Corporal</option>
            <option value="performance">Rendimiento Deportivo</option>
          </select>
        </div>
        {/* Botón de Enviar */}
        <button
          type="submit"
          disabled={loading}
          className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium p-2.5 rounded-lg transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Calculando tus metas..." : "Guardar Perfil y Calcular Macros"}
        </button>
      </form>
    </div>
  );
}