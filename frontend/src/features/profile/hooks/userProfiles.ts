import { useEffect, useState } from "react";
import { api } from "../../../api/client"; // Ajusta esta ruta según dónde guardes tus hooks

// 1. Definimos la interfaz para los datos básicos del usuario
export interface UserResponse {
    id: number;
    username: string;
    email: string;
    avatar_url: string | null; // Admite null por si el usuario no tiene foto aún
}

// 2. Actualizamos la interfaz Profile para incluir la relación anidada
export interface Profile {
    id: number;
    height: number;
    activity_level: string;
    calories_goal: number;
    carbs_goal: number;
    protein_goal: number;
    fats_goal: number;
    user_id: number;
    sex: string;
    age: number;
    weight: number;
    goal: string;

    // Inyectamos el objeto del usuario aquí mismo
    user: UserResponse;
}


export function useProfile() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // La variable 'mounted' evita fugas de memoria (memory leaks) si el componente se desmonta antes de que termine la petición
        let mounted = true;

        const fetchProfile = async () => {
            try {
                setLoading(true);
                // Hacemos la petición a tu cliente de API configurado
                const response = await api.get<Profile>("/profile/");

                if (mounted) {
                    setProfile(response.data);
                }
            } catch (err) {
                console.error(err);
                if (mounted) {
                    setError("Error cargando perfil");
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        // Función de limpieza (cleanup)
        return () => {
            mounted = false;
        };
    }, []);
    const updateProfileState = (updatedUser: UserResponse) => {
        setProfile(prev => prev ? { ...prev, user: updatedUser } : null);
    };

    return { profile, loading, error, setProfile, updateProfileState };
}