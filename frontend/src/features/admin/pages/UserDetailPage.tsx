import React, { useMemo } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import type { UserProfileResponse } from '../../../types/profile';

interface UserDetailPageProps {
  profileData?: UserProfileResponse;
  onBack: () => void; 
}

export const UserDetailPage: React.FC<UserDetailPageProps> = ({ profileData, onBack }) => {
  // Resguardo si la data tarda en llegar o es indefinida
  if (!profileData) {
    return (
      <AdminLayout pageTitle="Cargando Ficha...">
        <div className="text-center py-12 text-slate-400 animate-pulse">🔄 Cargando datos del perfil...</div>
      </AdminLayout>
    );
  }

  const profile = profileData;

  const dictionary: Record<string, string> = {
    fat_loss: '📉 Pérdida de Grasa',
    maintenance: '⚖️ Mantenimiento',
    muscle_gain: '💪 Ganancia Muscular',
    recomposition: '🔄 Recomposición Corporal',
    sedentary: '🪑 Sedentario (Poco ejercicio)',
    moderate: '🏃 Moderado (Actividad regular)',
    active: '🏋️ Intenso (Entrenamiento diario)',
    male: 'Hombre 🧑',
    female: 'Mujer 👩'
  };

  // 🧮 CÁLCULO INTELIGENTE DEL IMC AL VUELO
  const imcInfo = useMemo(() => {
    if (!profile.weight || !profile.height) return null;
    const heightInMeters = profile.height / 100;
    const bmi = parseFloat((profile.weight / (heightInMeters * heightInMeters)).toFixed(1));
    
    let classification = 'Normal';
    let color = 'text-emerald-600 bg-emerald-50 border-emerald-200';
    
    if (bmi < 18.5) {
      classification = 'Bajo Peso';
      color = 'text-sky-600 bg-sky-50 border-sky-200';
    } else if (bmi >= 25 && bmi < 29.9) {
      classification = 'Sobrepeso';
      color = 'text-amber-600 bg-amber-50 border-amber-200';
    } else if (bmi >= 29.9) {
      classification = 'Obesidad';
      color = 'text-rose-600 bg-rose-50 border-rose-200';
    }
    
    return { bmi, classification, color };
  }, [profile.weight, profile.height]);

  // 📊 CÁLCULO DE PORCENTAJES DE CALORÍAS DE MACROS
  // Proteínas y Carbohidratos = 4 kcal/g, Grasas = 9 kcal/g
  const totalMacroCalories = (profile.protein_goal * 4) + (profile.carbs_goal * 4) + (profile.fats_goal * 9);
  const getWidth = (grams: number, multiplier: number) => {
    if (!totalMacroCalories) return '0%';
    return `${Math.round(((grams * multiplier) / totalMacroCalories) * 100)}%`;
  };

  return (
    <AdminLayout pageTitle={`Ficha de Control - @${profile.user.username}`}>
      
      {/* 🧭 BOTÓN DE RETORNO ELEGANTE */}
      <button 
        onClick={onBack} 
        className="mb-6 text-xs text-slate-500 hover:text-slate-800 flex items-center gap-2 font-bold transition-all bg-white hover:bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 shadow-sm"
      >
        ← Volver al listado de usuarios
      </button>

      {/* 💳 CABECERA DE PERFIL PREMIUM */}
      <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between mb-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500" />
        <div className="flex items-center gap-4">
          {profile.user.avatar_url ? (
            <img src={profile.user.avatar_url} alt="avatar" className="w-16 h-16 rounded-full object-cover border-2 border-indigo-100 shadow-sm" />
          ) : (
            <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-black text-2xl rounded-full flex items-center justify-center uppercase shadow-md">
              {profile.user.username.slice(0, 2)}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-2xl font-black text-slate-900">@{profile.user.username}</h3>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                profile.user.status !== 'inactive' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}>
                {profile.user.status !== 'inactive' ? '🟢 Activo' : '🔴 Inactivo'}
              </span>
            </div>
            <p className="text-sm text-slate-500 font-medium mt-0.5">{profile.user.email} • <span className="text-slate-400">UID: {profile.user_id}</span></p>
          </div>
        </div>
        
        <span className="text-xs font-black uppercase tracking-wider px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl capitalize">
          💼 Rol: {profile.user.role}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLUMNA 1: DIAGNÓSTICO FÍSICO */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div>
            <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-wider border-b pb-2 mb-4">🩺 Composición Antropométrica</h4>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 block mb-0.5">Edad</span>
                <span className="font-extrabold text-slate-800">{profile.age} años</span>
              </div>
              <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 block mb-0.5">Género</span>
                <span className="font-extrabold text-slate-800">{dictionary[profile.sex] || profile.sex}</span>
              </div>
              <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 block mb-0.5">Estatura</span>
                <span className="font-extrabold text-slate-800">{profile.height} cm</span>
              </div>
              <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 block mb-0.5">Peso Actual</span>
                <span className="font-extrabold text-indigo-600">{profile.weight} kg</span>
              </div>
            </div>

            <div className="mt-5 bg-slate-50/50 p-3 rounded-xl border border-dashed border-slate-200">
              <span className="text-[11px] font-bold text-slate-400 block">Nivel de Gasto Energético</span>
              <p className="text-sm font-bold text-slate-700 mt-1">{dictionary[profile.activity_level] || profile.activity_level}</p>
            </div>
          </div>

          {/* Bloque Calculado de IMC */}
          {imcInfo && (
            <div className={`mt-4 p-4 rounded-xl border flex items-center justify-between ${imcInfo.color}`}>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider block opacity-70">Índice de Masa Corporal (IMC)</span>
                <span className="text-sm font-black mt-0.5 block">{imcInfo.classification}</span>
              </div>
              <span className="text-2xl font-black tracking-tight">{imcInfo.bmi}</span>
            </div>
          )}
        </div>

        {/* COLUMNA 2 Y 3: OBJETIVOS Y BARRAS METABÓLICAS */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-3 mb-5 gap-2">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Meta de Intervención</span>
                <h4 className="font-extrabold text-slate-800 text-lg">{dictionary[profile.goal] || profile.goal}</h4>
              </div>
              <span className="text-lg font-black text-amber-600 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200 shadow-sm">
                🔥 {profile.calories_goal.toLocaleString()} <span className="text-xs font-bold text-slate-400">kcal / día</span>
              </span>
            </div>

            {/* Fichas de Macronutrientes Dinámicas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-rose-50/40 border border-rose-100 p-4 rounded-xl relative overflow-hidden">
                <span className="text-xs font-bold text-rose-600 block mb-1">🥩 Proteínas</span>
                <span className="text-2xl font-black text-slate-800">{profile.protein_goal}g</span>
                <div className="text-[10px] text-slate-400 font-medium mt-1">({profile.protein_goal * 4} kcal)</div>
              </div>
              
              <div className="bg-amber-50/40 border border-amber-100 p-4 rounded-xl relative overflow-hidden">
                <span className="text-xs font-bold text-amber-600 block mb-1">🌾 Carbohidratos</span>
                <span className="text-2xl font-black text-slate-800">{profile.carbs_goal}g</span>
                <div className="text-[10px] text-slate-400 font-medium mt-1">({profile.carbs_goal * 4} kcal)</div>
              </div>

              <div className="bg-emerald-50/40 border border-emerald-100 p-4 rounded-xl relative overflow-hidden">
                <span className="text-xs font-bold text-emerald-600 block mb-1">🥑 Grasas</span>
                <span className="text-2xl font-black text-slate-800">{profile.fats_goal}g</span>
                <div className="text-[10px] text-slate-400 font-medium mt-1">({profile.fats_goal * 9} kcal)</div>
              </div>
            </div>

            {/* 📊 GRÁFICO DE DISTRIBUCIÓN NATURISTA (BARRAS DE PROGRESO) */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block mb-1">Distribución de Nutrientes</span>
              
              <div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden flex gap-[2px]">
                  <div className="bg-rose-500 h-full rounded-l-full transition-all" style={{ width: getWidth(profile.protein_goal, 4) }} title="Proteínas" />
                  <div className="bg-amber-500 h-full transition-all" style={{ width: getWidth(profile.carbs_goal, 4) }} title="Carbohidratos" />
                  <div className="bg-emerald-500 h-full rounded-r-full transition-all" style={{ width: getWidth(profile.fats_goal, 9) }} title="Grasas" />
                </div>
              </div>

              <div className="flex gap-4 justify-start text-[11px] font-bold text-slate-500 pt-1">
                <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"/> Prot {getWidth(profile.protein_goal, 4)}</div>
                <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"/> Carbs {getWidth(profile.carbs_goal, 4)}</div>
                <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"/> Grasas {getWidth(profile.fats_goal, 9)}</div>
              </div>
            </div>

          </div>

          {/* Acciones del Administrador */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-[11px] font-semibold text-slate-400">📅 Última sincronización metabólica directa</span>
            <button className="w-full sm:w-auto text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-4 py-2.5 rounded-xl hover:bg-indigo-100/70 active:scale-95 transition-all shadow-sm">
              📝 Solicitar Modificación de Plan
            </button>
          </div>
        </div>

      </div>

    </AdminLayout>
  );
};