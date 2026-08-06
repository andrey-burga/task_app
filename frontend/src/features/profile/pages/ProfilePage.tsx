import { useProfile } from '../hooks/userProfiles';
import { api } from '../../../api/client';
import React, { useState, useRef, useCallback, useEffect } from 'react';
// IMPORTANTE: Importamos el componente y el tipo Area de recorte
import Cropper, { type Area } from 'react-easy-crop';

export const ProfilePage: React.FC = () => {
    const { profile, loading, error, updateProfileState } = useProfile();

    // Estados del Modal y Formulario
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editUsername, setEditUsername] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    // ESTADOS PARA LA IMAGEN Y PREVISTA
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // NUEVOS ESTADOS PARA EL RECORTADOR (CROPPER)
    const [imageToCrop, setImageToCrop] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    // Limpieza de URLs creadas dinámicamente para evitar fugas de memoria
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

    // CONFIGURACIÓN DE CLOUDINARY
    const CLOUD_NAME = "dtd55xhzo";
    const UPLOAD_PRESET = "avatars_preset";

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center min-h-[400px] space-y-4">
                <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-2 border-gray-100"></div>
                    <div className="absolute inset-0 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
                </div>
                <span className="text-sm text-gray-500 font-medium tracking-wide">Cargando perfil...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-md mx-auto mt-12 p-5 bg-red-50/50 backdrop-blur-sm border border-red-100 text-red-700 rounded-xl shadow-sm text-sm">
                <div className="flex items-center gap-2">
                    <span className="font-semibold">Error de sincronización:</span>
                    <span>{error}</span>
                </div>
            </div>
        );
    }

    if (!profile) return null;

    const formatText = (text: string) => text.replace('_', ' ').toUpperCase();

    // Cálculos de distribución calórica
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

    // Manejar la selección del archivo original e iniciar modo recorte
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

    // Función auxiliar para procesar el recorte usando un Canvas de HTML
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
            image.onerror = (error) => reject(error);
        });
    };

    // Confirmar el acomodo/recorte de la foto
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
            } catch (e) {
                console.error("Error recortando la imagen", e);
                setSaveError("No se pudo procesar el recorte de la imagen.");
                setImageToCrop(null);
            }
        }
    };

    // Subir a Cloudinary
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

    // Guardar todos los cambios en el servidor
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
        } catch (err: unknown) {
            console.error(err);
            const errorObj = err as { response?: { data?: { detail?: string } }; message?: string };
            const msg = errorObj.response?.data?.detail || errorObj.message || "Error al guardar los cambios";
            setSaveError(msg);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-6 py-12 antialiased">
            {/* Header Minimalista */}
            <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Mi Perfil</h1>
                    <p className="text-gray-500 text-sm mt-1">Configuración general y objetivos métricos de tu cuenta.</p>
                </div>

                <div className="flex items-center gap-2">
                    <button className="inline-flex items-center justify-center px-3.5 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 transition-all active:scale-[0.98]">
                        Actualizar Peso
                    </button>
                    <button
                        onClick={handleOpenEditModal}
                        className="inline-flex items-center justify-center px-3.5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl shadow-sm hover:bg-indigo-700 transition-all active:scale-[0.98]"
                    >
                        Editar Perfil
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
                {/* Tarjeta de Datos Físicos */}
                <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-full flex flex-col">
                    <div className="flex flex-col items-center text-center pb-6 border-b border-gray-100">
                        <div className="relative h-20 w-20 rounded-full overflow-hidden border border-gray-200/80 shadow-sm mb-4 bg-gray-50 flex items-center justify-center group">
                            {profile.user.avatar_url ? (
                                <img
                                    src={profile.user.avatar_url}
                                    alt={profile.user.username}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-gray-600 font-bold text-xl select-none">
                                    {profile.user.username ? profile.user.username.charAt(0).toUpperCase() : 'U'}
                                </div>
                            )}
                        </div>

                        <h2 className="text-lg font-semibold text-gray-900">{profile.user.username}</h2>
                        <span className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100/50 tracking-wide uppercase">
                            {formatText(profile.goal)}
                        </span>
                    </div>

                    <div className="mt-6 space-y-4">
                        {[
                            { label: 'Edad', value: `${profile.age} años` },
                            { label: 'Estatura', value: `${profile.height} cm` },
                            { label: 'Peso actual', value: `${profile.weight} kg` },
                            { label: 'Nivel de actividad', value: profile.activity_level, capitalize: true },
                        ].map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-sm">
                                <span className="text-gray-400 font-medium">{item.label}</span>
                                <span className={`font-semibold text-gray-800 ${item.capitalize ? 'capitalize' : ''}`}>
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tarjeta de Requerimientos Nutricionales */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 transition-all duration-300 hover:shadow-md">
                    <h3 className="text-base font-semibold text-gray-900 mb-6">Objetivos Nutricionales Diarios</h3>

                    <div className="bg-gray-50/70 border border-gray-100 rounded-xl p-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Meta Energética</span>
                            <div className="text-3xl font-bold text-gray-900 mt-1 flex items-baseline gap-1">
                                {profile.calories_goal}
                                <span className="text-sm font-normal text-gray-500">kcal / día</span>
                            </div>
                        </div>
                        <div className="text-xs text-gray-400 sm:text-right font-mono">
                            Distribución total: {totalMacrosKcal} kcal
                        </div>
                    </div>

                    <div className="mb-8 space-y-2">
                        <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <span>Equilibrio de Macronutrientes</span>
                            <span className="font-mono text-gray-500">Ratio ({carbPct}% / {proteinPct}% / {fatsPct}%)</span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex shadow-inner">
                            <div style={{ width: `${carbPct}%` }} className="bg-indigo-500 h-full transition-all duration-500" title="Carbohidratos"></div>
                            <div style={{ width: `${proteinPct}%` }} className="bg-emerald-500 h-full transition-all duration-500" title="Proteínas"></div>
                            <div style={{ width: `${fatsPct}%` }} className="bg-amber-500 h-full transition-all duration-500" title="Grasas"></div>
                        </div>
                        <div className="flex gap-4 text-xs font-medium text-gray-400 pt-1">
                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-indigo-500 block"></span> Carbos</span>
                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 block"></span> Proteínas</span>
                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500 block"></span> Grasas</span>
                        </div>
                    </div>

                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Métricas por Componente</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                            { name: 'Carbohidratos', g: profile.carbs_goal, kcal: carbKcal, color: 'indigo' },
                            { name: 'Proteínas', g: profile.protein_goal, kcal: proteinKcal, color: 'emerald' },
                            { name: 'Grasas', g: profile.fats_goal, kcal: fatsKcal, color: 'amber' },
                        ].map((macro) => {
                            const accents: Record<string, string> = {
                                indigo: 'border-t-indigo-500 text-indigo-600 bg-indigo-50/10',
                                emerald: 'border-t-emerald-500 text-emerald-600 bg-emerald-50/10',
                                amber: 'border-t-amber-500 text-amber-600 bg-amber-50/10'
                            };

                            return (
                                <div
                                    key={macro.name}
                                    className={`bg-white border-t-2 ${accents[macro.color]} border-x border-b border-gray-100 rounded-xl p-4 transition-all duration-200 hover:translate-y-[-2px]`}
                                >
                                    <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wide">{macro.name}</span>
                                    <span className="block text-2xl font-bold text-gray-900 mt-1">{macro.g}<span className="text-sm font-medium text-gray-500 ml-0.5">g</span></span>
                                    <span className="text-[11px] text-gray-400 font-medium block mt-1">{macro.kcal} kcal</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* MODAL DE EDICIÓN */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white border border-gray-100 rounded-2xl shadow-xl max-w-md w-full p-6 relative overflow-hidden">

                        {/* INTERFAZ DE RECORTADOR SUPERPUESTA SI HAY IMAGEN SELECCIONADA */}
                        {imageToCrop ? (
                            <div className="absolute inset-0 bg-white z-10 flex flex-col p-6 timeline-fix">
                                <h3 className="text-base font-bold text-gray-900 mb-1">Ajusta tu foto de perfil</h3>
                                <p className="text-xs text-gray-500 mb-4">Arrastra, mueve o haz zoom para centrar tu rostro.</p>

                                {/* Contenedor del Visor */}
                                <div className="relative flex-1 bg-gray-900 rounded-xl overflow-hidden min-h-[220px]">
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
                                {/* Control deslizante de Zoom */}
                                <div className="mt-4 flex items-center gap-3">
                                    <span className="text-xs font-semibold text-gray-400 uppercase">Zoom</span>
                                    <input
                                        type="range"
                                        min={1}
                                        max={3}
                                        step={0.1}
                                        value={zoom}
                                        onChange={(e) => setZoom(Number(e.target.value))}
                                        className="w-full accent-indigo-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                                    />
                                </div>

                                {/* Acciones del recorte */}
                                <div className="flex items-center justify-end gap-2 pt-5 border-t border-gray-100 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setImageToCrop(null)}
                                        className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleConfirmCrop}
                                        className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all"
                                    >
                                        Confirmar Recorte
                                    </button>
                                </div>
                            </div>
                        ) : null}

                        {/* FORMULARIO ESTÁNDAR DEL MODAL */}
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Editar información de usuario</h3>
                        <p className="text-xs text-gray-500 mb-6">Modifica los detalles visibles de tu cuenta.</p>

                        <form onSubmit={handleSaveChanges} className="space-y-5">
                            {/* ZONA DE AVATAR INTERACTIVA */}
                            <div className="flex flex-col items-center justify-center space-y-3 pb-2">
                                <div className="relative h-24 w-24 rounded-full overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center group">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-gray-400 text-xs">Sin foto</span>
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
                                    className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-all"
                                >
                                    {selectedFile ? 'Cambiar foto' : 'Seleccionar foto'}
                                </button>
                            </div>

                            {/* CAMPO USERNAME */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                                    Nombre de usuario
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editUsername}
                                    onChange={(e) => setEditUsername(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                />
                            </div>

                            {saveError && (
                                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-medium border border-red-100">
                                    {saveError}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-sm font-semibold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all flex items-center gap-2"
                                >
                                    {isSaving ? 'Subiendo y guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};