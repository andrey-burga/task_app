import { useState, useEffect, memo } from "react"
import toast from "react-hot-toast"
import { Plus, X } from "lucide-react"
import { api, getApiErrorMessage } from "../../../api/client"
import { MacroPreview } from "./MacroPreview"

interface Food {
    id: number
    name: string
    calories_per_100g: number
    protein_per_100g: number
    carbs_per_100g: number
    fats_per_100g: number
}

interface AddedFood {
    foodId: number
    name: string
    grams: number
    calories_per_100g: number
    protein_per_100g: number
    carbs_per_100g: number
    fats_per_100g: number
}

interface InitialMealValues {
    type: "breakfast" | "lunch" | "dinner" | "snack"
    foodId: number
    foodName: string
    grams: number
    calories: number
}

interface Props {
    onAddMeal: (meal: {
        type: "breakfast" | "lunch" | "dinner" | "snack"
        foods: { foodId: number; grams: number }[]
    }) => void
    initialValues?: InitialMealValues | null
}

const FoodSearchForm = memo(function FoodSearchForm({ onAddMeal, initialValues }: Props) {
    const [type, setType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("breakfast")
    const [foods, setFoods] = useState<AddedFood[]>([])
    const [query, setQuery] = useState("")
    const [selectedFood, setSelectedFood] = useState<Food | null>(null)
    const [grams, setGrams] = useState<number>(100)
    const [results, setResults] = useState<Food[]>([])
    const [searching, setSearching] = useState(false)
    const [hasSearched, setHasSearched] = useState(false)

    // Custom Food Creation Panel
    const [showCustomForm, setShowCustomForm] = useState(false)
    const [creatingFood, setCreatingFood] = useState(false)
    const [customFood, setCustomFood] = useState({
        name: "",
        calories_per_100g: "",
        protein_per_100g: "",
        carbs_per_100g: "",
        fats_per_100g: "",
    })

    const isEditing = !!initialValues

    useEffect(() => {
        if (initialValues) {
            setType(initialValues.type)
            const factor = initialValues.grams > 0 ? 100 / initialValues.grams : 1
            setFoods([
                {
                    foodId: initialValues.foodId,
                    name: initialValues.foodName,
                    grams: initialValues.grams,
                    calories_per_100g: initialValues.calories * factor,
                    protein_per_100g: 0,
                    carbs_per_100g: 0,
                    fats_per_100g: 0
                }
            ])
            setSelectedFood(null)
            setQuery("")
            setShowCustomForm(false)
        } else {
            setFoods([])
        }
    }, [initialValues])

    useEffect(() => {
        const cleanQuery = query.trim()
        if (cleanQuery.length < 2) {
            setResults([])
            setHasSearched(false)
            return
        }

        const controller = new AbortController()

        const delayDebounceFn = setTimeout(async () => {
            try {
                setSearching(true)
                const res = await api.get<Food[]>("/foods/search", {
                    params: { query: cleanQuery },
                    signal: controller.signal
                })
                setResults(res.data)
                setHasSearched(true)
            } catch (err: unknown) {
                if (err instanceof Error && err.name !== "CanceledError") {
                    console.error("Error buscando alimentos:", err)
                }
            } finally {
                setSearching(false)
            }
        }, 250)

        return () => {
            clearTimeout(delayDebounceFn)
            controller.abort()
        }
    }, [query])

    function addFood() {
        if (!selectedFood) return

        setFoods(prev => [
            ...prev.slice(0, 4),
            {
                foodId: selectedFood.id,
                name: selectedFood.name,
                grams,
                calories_per_100g: selectedFood.calories_per_100g,
                protein_per_100g: selectedFood.protein_per_100g,
                carbs_per_100g: selectedFood.carbs_per_100g,
                fats_per_100g: selectedFood.fats_per_100g
            }
        ])

        setSelectedFood(null)
        setQuery("")
        setGrams(100)
        setResults([])
        setHasSearched(false)
    }

    function removeFood(index: number) {
        if (isEditing) return
        setFoods(prev => prev.filter((_, i) => i !== index))
    }

    const handleGramsChangeOnEdit = (newGrams: number) => {
        setFoods(prev => prev.map((f, i) => i === 0 ? { ...f, grams: newGrams } : f))
    }

    function handleSubmit() {
        if (foods.length === 0) return

        onAddMeal({
            type,
            foods: foods.map(f => ({ foodId: f.foodId, grams: f.grams }))
        })

        if (!isEditing) {
            setFoods([])
        }
    }

    async function handleCreateCustomFood(e: React.FormEvent) {
        e.preventDefault()
        const cleanName = customFood.name.trim()
        if (!cleanName) {
            toast.error("Ingresa el nombre del alimento.")
            return
        }

        try {
            setCreatingFood(true)
            const res = await api.post<Food>("/foods/", {
                name: cleanName,
                calories_per_100g: Number(customFood.calories_per_100g) || 0,
                protein_per_100g: Number(customFood.protein_per_100g) || 0,
                carbs_per_100g: Number(customFood.carbs_per_100g) || 0,
                fats_per_100g: Number(customFood.fats_per_100g) || 0,
            })
            toast.success(`"${res.data.name}" agregado a tu catálogo`)
            setSelectedFood(res.data)
            setShowCustomForm(false)
            setQuery("")
            setResults([])
            setHasSearched(false)
            setCustomFood({
                name: "",
                calories_per_100g: "",
                protein_per_100g: "",
                carbs_per_100g: "",
                fats_per_100g: "",
            })
        } catch (err) {
            toast.error(getApiErrorMessage(err, "No se pudo crear el alimento personalizado."))
        } finally {
            setCreatingFood(false)
        }
    }

    return (
        <div className="space-y-5">
            {/* 1. Selector de Tipo de Comida */}
            <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Momento del día</label>
                <div className="relative">
                    <select
                        value={type}
                        onChange={e => setType(e.target.value as "breakfast" | "lunch" | "dinner" | "snack")}
                        disabled={isEditing}
                        className={`w-full px-3 py-2.5 border rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 outline-none appearance-none ${
                            isEditing
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200'
                                : 'bg-slate-50 text-slate-700 border-slate-200 cursor-pointer focus:bg-white'
                        }`}
                    >
                        <option value="breakfast">Desayuno</option>
                        <option value="lunch">Almuerzo</option>
                        <option value="dinner">Cena</option>
                        <option value="snack">Merienda / Snack</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* 2. Buscador + Creación Personalizada */}
            {!isEditing && (
                <div className="flex flex-col space-y-2 relative">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Buscar Alimento</label>
                        <button
                            type="button"
                            onClick={() => {
                                setCustomFood(prev => ({ ...prev, name: query.trim() || prev.name }))
                                setShowCustomForm(prev => !prev)
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                            {showCustomForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            {showCustomForm ? "Cerrar formulario" : "Crear alimento"}
                        </button>
                    </div>

                    {!showCustomForm ? (
                        <>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    {searching ? (
                                        <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    )}
                                </div>
                                <input
                                    type="text"
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                    placeholder="Ej: Pollo, Arroz, Avena..."
                                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 placeholder-slate-400 text-slate-700 outline-none"
                                />
                            </div>

                            {results.length > 0 && (
                                <div className="absolute left-0 right-0 top-[72px] z-30 bg-white border border-slate-200 rounded-xl shadow-lg max-h-52 overflow-y-auto divide-y divide-slate-100 py-1">
                                    {results.map(food => (
                                        <button
                                            key={food.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedFood(food)
                                                setResults([])
                                                setHasSearched(false)
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors flex items-center justify-between gap-2"
                                        >
                                            <span className="font-medium truncate">{food.name}</span>
                                            <span className="text-xs text-slate-400 tabular-nums shrink-0">{food.calories_per_100g} kcal/100g</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {hasSearched && !searching && results.length === 0 && query.trim().length >= 2 && (
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-center justify-between gap-2">
                                    <span>No encontramos &quot;{query.trim()}&quot;.</span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCustomFood(prev => ({ ...prev, name: query.trim() }))
                                            setShowCustomForm(true)
                                        }}
                                        className="font-semibold text-emerald-700 hover:underline shrink-0"
                                    >
                                        + Agregar nuevo
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <form onSubmit={handleCreateCustomFood} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                            <p className="text-xs font-bold text-slate-700">Nuevo alimento personalizado (por 100g)</p>
                            <input
                                type="text"
                                required
                                placeholder="Nombre (ej. Yogurt Griego Natural)"
                                value={customFood.name}
                                onChange={e => setCustomFood(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-emerald-500"
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Calorías (kcal)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        required
                                        placeholder="0"
                                        value={customFood.calories_per_100g}
                                        onChange={e => setCustomFood(prev => ({ ...prev, calories_per_100g: e.target.value }))}
                                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs tabular-nums outline-none focus:border-emerald-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Proteína (g)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        required
                                        placeholder="0"
                                        value={customFood.protein_per_100g}
                                        onChange={e => setCustomFood(prev => ({ ...prev, protein_per_100g: e.target.value }))}
                                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs tabular-nums outline-none focus:border-emerald-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Carbos (g)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        required
                                        placeholder="0"
                                        value={customFood.carbs_per_100g}
                                        onChange={e => setCustomFood(prev => ({ ...prev, carbs_per_100g: e.target.value }))}
                                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs tabular-nums outline-none focus:border-emerald-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Grasas (g)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        required
                                        placeholder="0"
                                        value={customFood.fats_per_100g}
                                        onChange={e => setCustomFood(prev => ({ ...prev, fats_per_100g: e.target.value }))}
                                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs tabular-nums outline-none focus:border-emerald-500"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={creatingFood}
                                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
                            >
                                {creatingFood ? "Guardando alimento..." : "Guardar y seleccionar"}
                            </button>
                        </form>
                    )}
                </div>
            )}

            {/* Panel de Gramos */}
            {selectedFood && !isEditing && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                        <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">Alimento Seleccionado</p>
                        <button
                            type="button"
                            onClick={() => setSelectedFood(null)}
                            className="text-slate-500 hover:text-slate-700 text-xs font-medium"
                        >
                            Cancelar
                        </button>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-900">{selectedFood.name}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                            {selectedFood.calories_per_100g} kcal • P {selectedFood.protein_per_100g}g • C {selectedFood.carbs_per_100g}g • G {selectedFood.fats_per_100g}g (por 100g)
                        </p>
                    </div>

                    <div className="flex gap-2 items-center">
                        <div className="relative flex-1">
                            <input
                                type="number"
                                value={grams || ""}
                                onChange={e => setGrams(Number(e.target.value))}
                                className="w-full pr-8 pl-3 py-2 bg-white border border-slate-200 rounded-lg text-sm tabular-nums focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 outline-none"
                                min="1"
                            />
                            <span className="absolute inset-y-0 right-3 flex items-center text-xs font-bold text-slate-400">g</span>
                        </div>
                        <button
                            type="button"
                            onClick={addFood}
                            disabled={!grams || grams <= 0}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg transition-colors"
                        >
                            Agregar
                        </button>
                    </div>
                </div>
            )}

            {/* Lista Provisional / Input de edición directa */}
            {foods.length > 0 && (
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex justify-between">
                        <span>{isEditing ? "Modificar cantidad" : "Ingredientes del plato"}</span>
                        {!isEditing && <span className="text-slate-400 normal-case font-normal tabular-nums">{foods.length}/5</span>}
                    </label>
                    <div className="divide-y divide-slate-100 border border-slate-200 bg-slate-50/30 rounded-xl overflow-hidden">
                        {foods.map((f, i) => (
                            <div key={`${f.foodId}-${i}`} className="flex items-center justify-between p-3 bg-white hover:bg-slate-50 transition-colors">
                                <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                    <span className="text-sm font-semibold text-slate-800 truncate">{f.name}</span>

                                    {isEditing ? (
                                        <div className="relative w-24 ml-auto">
                                            <input
                                                type="number"
                                                value={f.grams || ""}
                                                min="1"
                                                onChange={e => handleGramsChangeOnEdit(Number(e.target.value))}
                                                className="w-full pr-6 pl-2 py-1 text-right bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold tabular-nums text-slate-800 outline-none focus:bg-white focus:border-emerald-500"
                                            />
                                            <span className="absolute inset-y-0 right-2 flex items-center text-[10px] font-bold text-slate-400">g</span>
                                        </div>
                                    ) : (
                                        <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-semibold tabular-nums shrink-0">
                                            {f.grams}g
                                        </span>
                                    )}
                                </div>

                                {!isEditing && (
                                    <button
                                        type="button"
                                        onClick={() => removeFood(i)}
                                        aria-label="Quitar alimento"
                                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors ml-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Vista Previa de Macros */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
                <MacroPreview foods={foods} />
            </div>

            {/* Botón de Enviar */}
            <button
                type="button"
                onClick={handleSubmit}
                disabled={foods.length === 0 || (isEditing && (!foods[0]?.grams || foods[0].grams <= 0))}
                className={`w-full py-2.5 text-sm font-bold text-center rounded-xl transition-colors ${
                    foods.length === 0 || (isEditing && (!foods[0]?.grams || foods[0].grams <= 0))
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                }`}
            >
                {isEditing ? "Actualizar porción" : "Guardar comida"}
            </button>
        </div>
    )
})

export default FoodSearchForm