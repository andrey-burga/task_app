import { useProfile } from '../hooks/userProfiles';
import { api } from '../../../api/client';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import Cropper, { type Area } from 'react-easy-crop';
import { Download, KeyRound, ShieldCheck } from 'lucide-react';

export const ProfilePage: React.FC = () => {
    const { profile, loading, error, setProfile, updateProfileState } = useProfile();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editUsername, setEditUsername] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const [isMetricsModalOpen, setIsMetricsModalOpen] = useState(false);
    const [editWeight, setEditWeight] = useState<string>('');
    const [editActivity, setEditActivity] = useState<string>('moderate');
    const [editGoal, setEditGoal] = useState<string>('maintenance');
    const [isSavingMetrics, setIsSavingMetrics] = useState(false);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [imageToCrop, setImageToCrop] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    useEffect(() => {
        return () => {
            if (imageToCrop) URL.revokeObjectURL(imageToCrop);
        };
    }, [imageToCrop]);

    const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const CLOUD_NAME = "dtd55xhzo";
    const UPLOAD_PRESET = "avatars_preset";

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="h-72 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
                    <div className="lg:col-span-2 h-72 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-md mx-auto mt-12 p-5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm">
                <span className="font-semibold">Error de sincronización: </span>
                <span>{error}</span>
            </div>
        );
    }

    if (!profile) return null;

    const formatText = (text: string) => text.replace('_', ' ');

    const carbKcal = profile.carbs_goal * 4;
    const proteinKcal = profile.protein_goal * 4;
    const fatsKcal = profile.fats_goal * 9;
    const totalMacrosKcal = carbKcal + proteinKcal + fatsKcal;

    const carbPct = Math.round((carbKcal / totalMacrosKcal) * 100) || 33;
    const proteinPct = Math.round((proteinKcal / totalMacrosKcal) * 100) || 33;
    const fatsPct = Math.round((fatsKcal / totalMacrosKcal) * 100) || 34;

    const handleOpenEditModal = () => {
        setEditUsername(profile.user.username);
        setPreviewUrl(profile.user.avatar_url);
        setSelectedFile(null);
        setImageToCrop(null);
        setSaveError(null);
        setIsModalOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (imageToCrop) URL.revokeObjectURL(imageToCrop);
            const url = URL.createObjectURL(file);
            setImageToCrop(url);
            setZoom(1);
            setCrop({ x: 0, y: 0 });
        }
    };

    const getCroppedImg = (imageSrc: string, pixelCrop: Area): Promise<File> => {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.src = imageSrc;
            image.crossOrigin = "anonymous";
            image.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error("No se pudo obtener el contexto 2D"));

                canvas.width = pixelCrop.width;
                canvas.height = pixelCrop.height;

                ctx.drawImage(
                    image,
                    pixelCrop.x,
                    pixelCrop.y,
                    pixelCrop.width,
                    pixelCrop.height,
                    0,
                    0,
                    pixelCrop.width,
                    pixelCrop.height
                );

                canvas.toBlob((blob) => {
                    if (!blob) return reject(new Error("Canvas vacío"));
                    const file = new File([blob], "avatar.jpeg", { type: "image/jpeg" });
                    resolve(file);
                }, 'image/jpeg');
            };
            image.onerror = (err) => reject(err);
        });
    };

    const handleConfirmCrop = async () => {
        if (imageToCrop && croppedAreaPixels) {
            try {
                const croppedFile = await getCroppedImg(imageToCrop, croppedAreaPixels);
                setSelectedFile(croppedFile);
                if (previewUrl && previewUrl.startsWith('blob:')) {
                    URL.revokeObjectURL(previewUrl);
                }
                setPreviewUrl(URL.createObjectURL(croppedFile));
                setImageToCrop(null);
            } catch {
                setSaveError("No se pudo procesar el recorte de la imagen.");
                setImageToCrop(null);
            }
        }
    };

    const uploadToCloudinary = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
            { method: "POST", body: formData }
        );

        if (!response.ok) {
            throw new Error("Error al subir la imagen al servidor de almacenamiento");
        }

        const data = await response.json();
        return data.secure_url;
    };

    const handleSaveChanges = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSaveError(null);

        try {
            let finalAvatarUrl = profile.user.avatar_url;
            if (selectedFile) {
                finalAvatarUrl = await uploadToCloudinary(selectedFile);
            }

            const response = await api.patch(`/users/${profile.user_id}`, {
                username: editUsername,
                avatar_url: finalAvatarUrl
            });

            updateProfileState(response.data);
            setIsModalOpen(false);
            toast.success("Perfil actualizado correctamente");
        } catch (err: unknown) {
            const errorObj = err as { response?: { data?: { detail?: string } }; message?: string };
            const msg = errorObj.response?.data?.detail || errorObj.message || "Error al guardar los cambios";
            setSaveError(msg);
            toast.error(msg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleOpenMetricsModal = () => {
        setEditWeight(String(profile.weight));
        setEditActivity(profile.activity_level || 'moderate');
        setEditGoal(profile.goal || 'maintenance');
        setIsMetricsModalOpen(true);
    };

    const handleSaveMetrics = async (e: React.FormEvent) => {
        e.preventDefault();
        const numericWeight = Number(editWeight);
        if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
            toast.error("Ingresa un peso válido en kg.");
            return;
        }
        try {
            setIsSavingMetrics(true);
            const res = await api.patch(`/profile/${profile.user_id}`, {
                weight: numericWeight,
                activity_level: editActivity,
                goal: editGoal,
            });
            setProfile(res.data);
            setIsMetricsModalOpen(false);
            toast.success("Peso y metas calóricas actualizados");
        } catch (err: unknown) {
            const errorObj = err as { response?: { data?: { detail?: string } }; message?: string };
            toast.error(errorObj.response?.data?.detail || "No se pudieron actualizar las métricas.");
        } finally {
            setIsSavingMetrics(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError(null);

        if (newPassword.length < 6) {
            setPasswordError('La nueva contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError('La confirmación no coincide con la nueva contraseña.');
            return;
        }
        if (currentPassword === newPassword) {
            setPasswordError('La nueva contraseña debe ser diferente a la actual.');
            return;
        }

        try {
            setIsChangingPassword(true);
            await api.post('/auth/change-password', {
                current_password: currentPassword,
                new_password: newPassword,
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            toast.success('Contraseña actualizada correctamente');
        } catch (err: unknown) {
            const errorObj = err as { response?: { data?: { detail?: string } }; message?: string };
            const msg = errorObj.response?.data?.detail || 'No se pudo actualizar la contraseña.';
            setPasswordError(msg);
            toast.error(msg);
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleExportData = async () => {
        try {
            setIsExporting(true);
            const res = await api.get('/profile/export', { responseType: 'blob' });
            const blob = new Blob([res.data], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const safeUser = (profile?.user.username || 'usuario').replace(/[^a-zA-Z0-9_-]/g, '_');
            const today = new Date().toISOString().split('T')[0];
            link.href = url;
            link.download = `kawsay_respaldo_${safeUser}_${today}.json`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
            toast.success('Respaldo JSON descargado');
        } catch (err: unknown) {
            const errorObj = err as { response?: { data?: { detail?: string } } };
            toast.error(errorObj.response?.data?.detail || 'No se pudo exportar tu respaldo.');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Mi Perfil</h1>
                    <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
                        Configuración general, objetivos nutricionales, seguridad y respaldo portátil.
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleOpenMetricsModal}
                        className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200/80 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                        Actualizar Peso
                    </button>
                    <button
                        type="button"
                        onClick={handleOpenEditModal}
                        className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors cursor-pointer"
                    >
                        Editar Perfil
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Tarjeta de Datos Físicos */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col">
                    <div className="flex flex-col items-center text-center pb-6 border-b border-slate-100">
                        <div className="h-20 w-20 rounded-2xl overflow-hidden border border-slate-200/80 mb-4 bg-slate-50 flex items-center justify-center">
                            {profile.user.avatar_url ? (
                                <img
                                    src={profile.user.avatar_url}
                                    alt={profile.user.username}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold text-xl select-none">
                                    {profile.user.username ? profile.user.username.charAt(0).toUpperCase() : 'U'}
                                </div>
                            )}
                        </div>

                        <h2 className="text-lg font-bold text-slate-900">{profile.user.username}</h2>
                        <p className="text-xs font-semibold text-emerald-700 capitalize mt-1">
                            Objetivo · {formatText(profile.goal)}
                        </p>
                    </div>

                    <div className="mt-6 space-y-4 tabular-nums">
                        {[
                            { label: 'Edad', value: `${profile.age} años` },
                            { label: 'Estatura', value: `${profile.height} cm` },
                            { label: 'Peso actual', value: `${profile.weight} kg` },
                            { label: 'Nivel de actividad', value: profile.activity_level, capitalize: true },
                        ].map((item) => (
                            <div key={item.label} className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-medium">{item.label}</span>
                                <span className={`font-semibold text-slate-900 ${item.capitalize ? 'capitalize' : ''}`}>
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tarjeta de Requerimientos Nutricionales */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6">
                    <h3 className="text-base font-bold text-slate-900 mb-6">Objetivos Nutricionales Diarios</h3>

                    <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Meta Energética</span>
                            <div className="text-3xl font-bold text-slate-900 mt-1 flex items-baseline gap-1 tabular-nums">
                                {profile.calories_goal}
                                <span className="text-sm font-medium text-slate-500">kcal / día</span>
                            </div>
                        </div>
                        <div className="text-xs text-slate-500 sm:text-right font-mono tabular-nums">
                            Distribución total: {totalMacrosKcal} kcal
                        </div>
                    </div>

                    <div className="mb-6 space-y-2">
                        <div className="flex justify-between items-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            <span>Equilibrio de Macronutrientes</span>
                            <span className="font-mono text-slate-600 tabular-nums">Ratio ({carbPct}% / {proteinPct}% / {fatsPct}%)</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                            <div style={{ width: `${carbPct}%` }} className="bg-teal-500 h-full transition-all duration-500" title="Carbohidratos" />
                            <div style={{ width: `${proteinPct}%` }} className="bg-blue-600 h-full transition-all duration-500" title="Proteínas" />
                            <div style={{ width: `${fatsPct}%` }} className="bg-amber-500 h-full transition-all duration-500" title="Grasas" />
                        </div>
                        <div className="flex gap-5 text-xs font-medium text-slate-500 pt-1">
                            <span>Carbos ({carbPct}%)</span>
                            <span aria-hidden="true">·</span>
                            <span>Proteínas ({proteinPct}%)</span>
                            <span aria-hidden="true">·</span>
                            <span>Grasas ({fatsPct}%)</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                            <span className="block text-xs font-semibold text-teal-700">Carbohidratos</span>
                            <span className="block text-2xl font-bold text-slate-900 mt-1">
                                {profile.carbs_goal}<span className="text-sm font-medium text-slate-500 ml-0.5">g</span>
                            </span>
                            <span className="text-xs text-slate-500 block mt-1">{carbKcal} kcal</span>
                        </div>
                        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                            <span className="block text-xs font-semibold text-blue-700">Proteínas</span>
                            <span className="block text-2xl font-bold text-slate-900 mt-1">
                                {profile.protein_goal}<span className="text-sm font-medium text-slate-500 ml-0.5">g</span>
                            </span>
                            <span className="text-xs text-slate-500 block mt-1">{proteinKcal} kcal</span>
                        </div>
                        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                            <span className="block text-xs font-semibold text-amber-700">Grasas</span>
                            <span className="block text-2xl font-bold text-slate-900 mt-1">
                                {profile.fats_goal}<span className="text-sm font-medium text-slate-500 ml-0.5">g</span>
                            </span>
                            <span className="text-xs text-slate-500 block mt-1">{fatsKcal} kcal</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* SEGURIDAD Y PORTABILIDAD DE DATOS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                            <KeyRound className="w-4 h-4" />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900">Seguridad de la Cuenta</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Actualiza tu contraseña verificando primero tu clave actual.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleChangePassword} className="space-y-3.5 pt-1">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                                Contraseña actual
                            </label>
                            <input
                                type="password"
                                required
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                                    Nueva contraseña
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                                    Confirmar nueva
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        {passwordError && (
                            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                                {passwordError}
                            </p>
                        )}

                        <div className="pt-1 flex justify-end">
                            <button
                                type="submit"
                                disabled={isChangingPassword}
                                className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
                            >
                                {isChangingPassword ? 'Actualizando...' : 'Actualizar contraseña'}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-slate-900">Exportar mis datos</h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Descarga un respaldo portátil en formato JSON con toda tu actividad personal.
                                </p>
                            </div>
                        </div>

                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs text-slate-600 space-y-1.5">
                            <p className="font-semibold text-slate-800">El archivo incluye:</p>
                            <ul className="list-disc pl-4 space-y-1">
                                <li>Perfil biométrico y metas de calorías/macronutrientes</li>
                                <li>Tareas, historial de sesiones Pomodoro y comidas registradas</li>
                                <li>Evaluaciones antropométricas ISAK y resultados calculados</li>
                                <li>Cuentas financieras, movimientos y planes en cuotas</li>
                            </ul>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={handleExportData}
                            disabled={isExporting}
                            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
                        >
                            <Download className="w-4 h-4" />
                            <span>{isExporting ? 'Generando respaldo...' : 'Exportar mis datos (JSON)'}</span>
                        </button>
                    </div>
                </section>
            </div>

            {/* MODAL DE EDICIÓN */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6 relative overflow-hidden">
                        {imageToCrop ? (
                            <div className="absolute inset-0 bg-white z-10 flex flex-col p-6">
                                <h3 className="text-base font-bold text-slate-900 mb-1">Ajusta tu foto de perfil</h3>
                                <p className="text-xs text-slate-500 mb-4">Arrastra o haz zoom para centrar tu rostro.</p>

                                <div className="relative flex-1 bg-slate-900 rounded-xl overflow-hidden min-h-[220px]">
                                    <Cropper
                                        image={imageToCrop}
                                        crop={crop}
                                        zoom={zoom}
                                        aspect={1}
                                        cropShape="round"
                                        showGrid={false}
                                        onCropChange={setCrop}
                                        onZoomChange={setZoom}
                                        onCropComplete={onCropComplete}
                                    />
                                </div>
                                <div className="mt-4 flex items-center gap-3">
                                    <span className="text-xs font-semibold text-slate-500 uppercase">Zoom</span>
                                    <input
                                        type="range"
                                        min={1}
                                        max={3}
                                        step={0.1}
                                        value={zoom}
                                        onChange={(e) => setZoom(Number(e.target.value))}
                                        className="w-full accent-emerald-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
                                    />
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-5 border-t border-slate-100 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setImageToCrop(null)}
                                        className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleConfirmCrop}
                                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
                                    >
                                        Confirmar Recorte
                                    </button>
                                </div>
                            </div>
                        ) : null}

                        <h3 className="text-lg font-bold text-slate-900 mb-1">Editar información de usuario</h3>
                        <p className="text-xs text-slate-500 mb-6">Modifica los detalles visibles de tu cuenta.</p>

                        <form onSubmit={handleSaveChanges} className="space-y-5">
                            <div className="flex flex-col items-center justify-center space-y-3 pb-2">
                                <div className="h-24 w-24 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-slate-400 text-xs">Sin foto</span>
                                    )}
                                </div>

                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    accept="image/*"
                                    className="hidden"
                                    onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
                                />

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-3.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors cursor-pointer"
                                >
                                    {selectedFile ? 'Cambiar foto' : 'Seleccionar foto'}
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                                    Nombre de usuario
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editUsername}
                                    onChange={(e) => setEditUsername(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                                />
                            </div>

                            {saveError && (
                                <div className="p-3 bg-rose-50 text-rose-700 rounded-xl text-xs font-medium border border-rose-200">
                                    {saveError}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
                                >
                                    {isSaving ? 'Subiendo y guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL DE ACTUALIZACIÓN DE PESO Y OBJETIVOS */}
            {isMetricsModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Actualizar peso y objetivos</h3>
                        <p className="text-xs text-slate-500 mb-5">
                            Tus calorías y macronutrientes diarios se recalcularán automáticamente según tus datos actuales.
                        </p>

                        <form onSubmit={handleSaveMetrics} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                                    Peso actual (kg)
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="20"
                                    max="350"
                                    required
                                    value={editWeight}
                                    onChange={(e) => setEditWeight(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl tabular-nums focus:outline-none focus:bg-white focus:border-emerald-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                                    Nivel de Actividad
                                </label>
                                <select
                                    value={editActivity}
                                    onChange={(e) => setEditActivity(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                                >
                                    <option value="sedentario">Sedentario (Poco o nada)</option>
                                    <option value="ligero">Ligero (1-3 días/sem)</option>
                                    <option value="moderate">Moderado (3-5 días/sem)</option>
                                    <option value="activo">Activo (6-7 días/sem)</option>
                                    <option value="muy_activo">Muy Activo (Atleta)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                                    Objetivo Personal
                                </label>
                                <select
                                    value={editGoal}
                                    onChange={(e) => setEditGoal(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                                >
                                    <option value="fat_loss">Pérdida de Grasa</option>
                                    <option value="muscle_gain">Ganancia Muscular</option>
                                    <option value="maintenance">Mantenimiento</option>
                                    <option value="recomposition">Recomposición Corporal</option>
                                    <option value="performance">Rendimiento Deportivo</option>
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    disabled={isSavingMetrics}
                                    onClick={() => setIsMetricsModalOpen(false)}
                                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingMetrics}
                                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors disabled:opacity-50"
                                >
                                    {isSavingMetrics ? 'Recalculando...' : 'Guardar y Recalcular'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};