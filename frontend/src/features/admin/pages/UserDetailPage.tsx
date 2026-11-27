import React, { useMemo, useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Activity, Flame, Scale, Utensils } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { api } from '../../../api/client';
import type { UserProfileResponse } from '../../../types/profile';

interface UserDetailPageProps {
  profileData?: UserProfileResponse;
  onBack: () => void;
}

const LABELS_MAP: Record<string, string> = {
  fat_loss: 'Pérdida de Grasa',
  maintenance: 'Mantenimiento',
  muscle_gain: 'Ganancia Muscular',
  recomposition: 'Recomposición Corporal',
  sedentary: 'Sedentario',
  moderate: 'Moderado',
  active: 'Intenso',
  male: 'Masculino',
  female: 'Femenino',
};

export const UserDetailPage: React.FC<UserDetailPageProps> = ({
  profileData: propProfile,
  onBack,
}) => {
  const { id } = useParams<{ id: string }>();
  const [fetchedProfile, setFetchedProfile] = useState<UserProfileResponse | undefined>(undefined);

  useEffect(() => {
    if (propProfile || !id) return;
    let active = true;
    api
      .get<UserProfileResponse>(`/profile/${id}`)
      .then((res) => {
        if (active) setFetchedProfile(res.data);
      })
      .catch(() => {
        // Handled by loading/empty state
      });
    return () => {
      active = false;
    };
  }, [propProfile, id]);

  const profileData = propProfile ?? fetchedProfile;

  const imcInfo = useMemo(() => {
    if (!profileData?.weight || !profileData?.height) return null;
    const heightInMeters = profileData.height / 100;
    const bmi = parseFloat((profileData.weight / (heightInMeters * heightInMeters)).toFixed(1));

    let classification = 'Normal';
    let color = 'text-emerald-700 bg-emerald-50 border-emerald-200';

    if (bmi < 18.5) {
      classification = 'Bajo Peso';
      color = 'text-blue-700 bg-blue-50 border-blue-200';
    } else if (bmi >= 25 && bmi < 29.9) {
      classification = 'Sobrepeso';
      color = 'text-amber-700 bg-amber-50 border-amber-200';
    } else if (bmi >= 29.9) {
      classification = 'Obesidad';
      color = 'text-rose-700 bg-rose-50 border-rose-200';
    }

    return { bmi, classification, color };
  }, [profileData?.weight, profileData?.height]);

  if (!profileData) {
    return (
      <AdminLayout pageTitle="Ficha de Usuario">
        <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-14 text-slate-500 text-sm">
          Cargando datos del perfil...
        </div>
      </AdminLayout>
    );
  }

  const profile = profileData;
  const totalMacroCalories =
    profile.protein_goal * 4 + profile.carbs_goal * 4 + profile.fats_goal * 9;
  const getWidth = (grams: number, multiplier: number) => {
    if (!totalMacroCalories) return '0%';
    return `${Math.round(((grams * multiplier) / totalMacroCalories) * 100)}%`;
  };

  return (
    <AdminLayout pageTitle={`Ficha de Control · @${profile.user.username}`}>
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/80 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al listado de usuarios</span>
        </button>

        {/* Cabecera de Perfil */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between">
          <div className="flex items-center gap-4">
            {profile.user.avatar_url ? (
              <img
                src={profile.user.avatar_url}
                alt={profile.user.username}
                className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
              />
            ) : (
              <div className="w-14 h-14 bg-emerald-600 text-white font-bold text-lg rounded-2xl flex items-center justify-center uppercase">
                {profile.user.username.slice(0, 2)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">@{profile.user.username}</h2>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-lg border ${
                    profile.user.status !== 'inactive'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {profile.user.status !== 'inactive' ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {profile.user.email} · UID #{profile.user_id} · Rol:{' '}
                <span className="capitalize font-semibold text-slate-700">{profile.user.role}</span>
              </p>
            </div>
          </div>

          <Link
            to="/admin/meals"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl hover:bg-emerald-100 transition-colors"
          >
            <Utensils className="w-4 h-4" />
            <span>Auditar Ingesta Diaria</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Diagnóstico Físico */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 space-y-5 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                <Scale className="w-4 h-4 text-emerald-600" />
                <span>Composición Antropométrica</span>
              </h3>

              <div className="grid grid-cols-2 gap-3 text-sm tabular-nums">
                <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/60">
                  <span className="text-xs font-medium text-slate-500 block mb-0.5">Edad</span>
                  <span className="font-bold text-slate-900">{profile.age} años</span>
                </div>
                <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/60">
                  <span className="text-xs font-medium text-slate-500 block mb-0.5">Sexo</span>
                  <span className="font-bold text-slate-900">
                    {LABELS_MAP[profile.sex] || profile.sex}
                  </span>
                </div>
                <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/60">
                  <span className="text-xs font-medium text-slate-500 block mb-0.5">Estatura</span>
                  <span className="font-bold text-slate-900">{profile.height} cm</span>
                </div>
                <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/60">
                  <span className="text-xs font-medium text-slate-500 block mb-0.5">Peso Actual</span>
                  <span className="font-bold text-emerald-700">{profile.weight} kg</span>
                </div>
              </div>

              <div className="mt-4 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/60">
                <span className="text-xs font-medium text-slate-500 block">
                  Nivel de Actividad
                </span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">
                  {LABELS_MAP[profile.activity_level] || profile.activity_level}
                </p>
              </div>
            </div>

            {imcInfo && (
              <div className={`p-4 rounded-xl border flex items-center justify-between ${imcInfo.color}`}>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider block opacity-80">
                    Índice de Masa Corporal
                  </span>
                  <span className="text-sm font-bold mt-0.5 block">{imcInfo.classification}</span>
                </div>
                <span className="text-2xl font-bold tabular-nums">{imcInfo.bmi}</span>
              </div>
            )}
          </div>

          {/* Objetivos y Macros */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 mb-5 gap-3">
                <div>
                  <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-600" />
                    Meta de Intervención
                  </span>
                  <h3 className="font-bold text-slate-900 text-lg mt-0.5">
                    {LABELS_MAP[profile.goal] || profile.goal}
                  </h3>
                </div>
                <div className="inline-flex items-center gap-2 text-lg font-bold text-amber-700 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200 tabular-nums">
                  <Flame className="w-4 h-4" />
                  <span>{profile.calories_goal.toLocaleString()}</span>
                  <span className="text-xs font-medium text-amber-600">kcal / día</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 tabular-nums">
                <div className="bg-slate-50/70 border border-slate-200/70 p-4 rounded-xl">
                  <span className="text-xs font-semibold text-rose-700 block mb-1">Proteínas</span>
                  <span className="text-2xl font-bold text-slate-900">{profile.protein_goal}g</span>
                  <div className="text-xs text-slate-500 mt-1">{profile.protein_goal * 4} kcal</div>
                </div>

                <div className="bg-slate-50/70 border border-slate-200/70 p-4 rounded-xl">
                  <span className="text-xs font-semibold text-amber-700 block mb-1">
                    Carbohidratos
                  </span>
                  <span className="text-2xl font-bold text-slate-900">{profile.carbs_goal}g</span>
                  <div className="text-xs text-slate-500 mt-1">{profile.carbs_goal * 4} kcal</div>
                </div>

                <div className="bg-slate-50/70 border border-slate-200/70 p-4 rounded-xl">
                  <span className="text-xs font-semibold text-emerald-700 block mb-1">Grasas</span>
                  <span className="text-2xl font-bold text-slate-900">{profile.fats_goal}g</span>
                  <div className="text-xs text-slate-500 mt-1">{profile.fats_goal * 9} kcal</div>
                </div>
              </div>

              <div className="space-y-3 bg-slate-50/70 p-4 rounded-xl border border-slate-200/70">
                <span className="text-xs font-semibold text-slate-600 block">
                  Distribución Calórica
                </span>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden flex gap-0.5">
                  <div
                    className="bg-rose-500 h-full transition-all"
                    style={{ width: getWidth(profile.protein_goal, 4) }}
                  />
                  <div
                    className="bg-amber-500 h-full transition-all"
                    style={{ width: getWidth(profile.carbs_goal, 4) }}
                  />
                  <div
                    className="bg-emerald-500 h-full transition-all"
                    style={{ width: getWidth(profile.fats_goal, 9) }}
                  />
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 tabular-nums">
                  <span>Proteína {getWidth(profile.protein_goal, 4)}</span>
                  <span>Carbohidratos {getWidth(profile.carbs_goal, 4)}</span>
                  <span>Grasas {getWidth(profile.fats_goal, 9)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};