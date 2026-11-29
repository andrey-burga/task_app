import { api } from "../../../api/client";
import type { UserPlan, UserPlanStatus, UserProfileResponse, UserResponse } from "../../../types/profile";
import type { MealsResponse } from "../../../types/meal";

export interface FoodCatalogItem {
  id: number;
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
}

export interface FoodCatalogPayload {
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
}

export type UserRoleOption = "client" | "nutritionist" | "admin";

export const adminService = {
  getAllProfiles: async (): Promise<UserProfileResponse[]> => {
    const response = await api.get<UserProfileResponse[]>("/profile/all");
    return response.data;
  },

  getUserMealsForAdmin: async (userId: number, date: string): Promise<MealsResponse> => {
    const response = await api.get<MealsResponse>("/meals/user-meals", {
      params: {
        user_id: userId,
        date,
      },
    });
    return response.data;
  },

  updateUserStatus: async (
    userId: number,
    status: "active" | "inactive" | "suspended"
  ): Promise<{ message: string; user: { id: number; status: string } }> => {
    const response = await api.patch<{ message: string; user: { id: number; status: string } }>(
      `/users/${userId}/status`,
      { status }
    );
    return response.data;
  },

  updateUserRole: async (
    userId: number,
    role: UserRoleOption
  ): Promise<{ id: number; role: UserRoleOption }> => {
    const response = await api.patch<{ id: number; role: UserRoleOption }>(
      `/users/${userId}`,
      { role }
    );
    return response.data;
  },

  updateUserSubscription: async (
    userId: number,
    payload: {
      plan?: UserPlan;
      plan_status?: UserPlanStatus;
      plan_expires_at?: string | null;
    }
  ): Promise<{ message: string; user: UserResponse }> => {
    const response = await api.patch<{ message: string; user: UserResponse }>(
      `/users/${userId}/subscription`,
      payload
    );
    return response.data;
  },

  getAllFoods: async (): Promise<FoodCatalogItem[]> => {
    const response = await api.get<FoodCatalogItem[]>("/foods/");
    return response.data;
  },

  createFood: async (payload: FoodCatalogPayload): Promise<FoodCatalogItem> => {
    const response = await api.post<FoodCatalogItem>("/foods/", payload);
    return response.data;
  },

  updateFood: async (foodId: number, payload: FoodCatalogPayload): Promise<FoodCatalogItem> => {
    const response = await api.put<FoodCatalogItem>(`/foods/${foodId}`, payload);
    return response.data;
  },

  deleteFood: async (foodId: number): Promise<void> => {
    await api.delete(`/foods/${foodId}`);
  },
};