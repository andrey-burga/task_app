import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { api, getApiErrorMessage } from "../../../api/client"

export interface FoodItemInput {
    foodId: number
    grams: number
}

export interface NewMealInput {
    type: "breakfast" | "lunch" | "dinner" | "snack"
    foods: FoodItemInput[]
}

export interface UpdateMealInput {
    mealEntryId: number 
    grams: number
}

export interface Macros {
    calories: number
    protein: number
    carbs: number
    fats: number
}

export interface ConsumedFood {
    id: number
    food_id: number
    food_name: string
    grams: number
    calories: number
    protein: number
    carbs: number
    fats: number
}

export interface MealsResponse {
    date: string
    day_total_macros: Macros
    meals: Record<string, {
        total_macros: Macros
        foods_consumed: ConsumedFood[]
    }>
}

const fetchMealsApi = async (date: string): Promise<MealsResponse> => {
    const res = await api.get("/meals/", { params: { date } })
    return res.data
}

const createMealApi = async ({ input, date }: { input: NewMealInput; date: string }) => {
    return api.post("/meals/", {
        meal_type: input.type,
        date: date,
        foods: input.foods.map(f => ({
            food_id: f.foodId,
            grams: f.grams
        }))
    })
}

const deleteMealApi = async (mealEntryId: number) => {
    return api.delete(`/meals/${mealEntryId}/`)
}

const updateMealApi = async ({ mealEntryId, grams }: UpdateMealInput) => {
    return api.put(`/meals/${mealEntryId}/`, { grams })
}

export function useMeals(selectedDate: string) {
    const queryClient = useQueryClient()

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["meals", selectedDate],
        queryFn: () => fetchMealsApi(selectedDate)
    })

    const addMutation = useMutation({
        mutationFn: (input: NewMealInput) => createMealApi({ input, date: selectedDate }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["meals", selectedDate] })
            toast.success("Alimentos registrados en tu día")
        },
        onError: (err) => {
            toast.error(getApiErrorMessage(err, "No se pudieron guardar los alimentos"))
        }
    })

    const deleteMutation = useMutation({
        mutationFn: deleteMealApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["meals", selectedDate] })
            toast.success("Alimento eliminado del registro")
        },
        onError: (err) => {
            toast.error(getApiErrorMessage(err, "No se pudo eliminar el alimento"))
        }
    })

    const updateMutation = useMutation({
        mutationFn: updateMealApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["meals", selectedDate] })
            toast.success("Porción actualizada")
        },
        onError: (err) => {
            toast.error(getApiErrorMessage(err, "Error al actualizar la porción"))
        }
    })

    return {
        data,
        mealsByType: data?.meals ?? {},
        stats: data?.day_total_macros ?? { calories: 0, protein: 0, carbs: 0, fats: 0 },
        loading: isLoading,
        isError,
        refetch,
        addMeal: addMutation.mutate,
        deleteMeal: deleteMutation.mutate,
        updateMeal: updateMutation.mutate,
        isAdding: addMutation.isPending,
        isDeleting: deleteMutation.isPending,
        isUpdating: updateMutation.isPending
    }
}