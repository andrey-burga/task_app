import { useState, useEffect, memo } from "react"
import { api } from "../../../api/client"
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

    const isEditing = !!initialValues;

    // Sincroniza el formulario cuando se entra en modo edición o se cancela
    useEffect(() => {
        if (initialValues) {
            setType(initialValues.type)
            const factor = 100 / initialValues.grams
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
        } else {
            setFoods([])
        }
    }, [initialValues])

    // DEBOUNCE PARA BUSCADOR
    useEffect(() => {
        const cleanQuery = query.trim()
        if (cleanQuery.length < 2) {
            setResults([])
            return
        }

        const controller = new AbortController()
        
        const delayDebounceFn = setTimeout(async () => {
            try {
                setSearching(true)
                const res = await api.get("/foods/search", {
                    params: { query: cleanQuery },
                    signal: controller.signal 
                })
                setResults(res.data)
            } catch (err: unknown) {
                if (err instanceof Error && err.name !== "CanceledError") {
                    console.error("Error buscando alimentos:", err)
                }
            } finally {
                setSearching(false)
            }
        }, 300)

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

    return (
        <div className="space-y-5">
            {/* 1. Selector de Tipo de Comida */}
            <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Momento del día</label>
                <div className="relative">
                    <select 
                        value={type} 
                        onChange={e => setType(e.target.value as "breakfast" | "lunch" | "dinner" | "snack")}
                        disabled={isEditing}
                        className={`w-full px-3 py-2.5 border rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 outline-none appearance-none ${
                            isEditing 
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200' 
                                : 'bg-gray-50 text-gray-700 border-gray-200 cursor-pointer focus:bg-white'
                        }`}
                    >
                        <option value="breakfast">🌅 Desayuno</option>
                        <option value="lunch">☀️ Almuerzo</option>
                        <option value="dinner">🌙 Cena</option>
                        <option value="snack">🍏 Snack</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Ocultamos el buscador si estamos editando, ya que el alimento ya está pre-seleccionado */}
            {!isEditing && (
                <div className="flex flex-col space-y-1.5 relative">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Buscar Alimento</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            {searching ? (
                                <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            )}
                        </div>
                        <input
                            type="text"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Escribe ej: Pollo, Arroz..."
                            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 placeholder-gray-400 text-gray-700 outline-none"
                        />
                    </div>

                    {results.length > 0 && (
                        <div className="absolute left-0 right-0 top-[68px] z-30 bg-white border border-gray-200/80 rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-gray-50 py-1">
                            {results.map(food => (
                                <button
                                    key={food.id}
                                    type="button"
                                    onClick={() => {
                                        setSelectedFood(food)
                                        setResults([])
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 font-medium transition-colors duration-150"
                                >
                                    {food.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Panel de Gramos (Modo creación normal) */}
            {selectedFood && !isEditing && (
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                        <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">Alimento Seleccionado</p>
                        <button 
                            type="button"
                            onClick={() => setSelectedFood(null)}
                            className="text-gray-400 hover:text-gray-600 text-xs font-medium"
                        >
                            Cancelar
                        </button>
                    </div>
                    <p className="text-sm font-semibold text-gray-800">{selectedFood.name}</p>
                    
                    <div className="flex gap-2 items-center">
                        <div className="relative flex-1">
                            <input
                                type="number"
                                value={grams || ""}
                                onChange={e => setGrams(Number(e.target.value))}
                                className="w-full pr-8 pl-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-gray-700 outline-none"
                                min="1"
                            />
                            <span className="absolute inset-y-0 right-3 flex items-center text-xs font-bold text-gray-400">g</span>
                        </div>
                        <button 
                            type="button"
                            onClick={addFood}
                            disabled={!grams || grams <= 0}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg shadow-sm shadow-emerald-100 transition-colors duration-150"
                        >
                            Agregar
                        </button>
                    </div>
                </div>
            )}

            {/* 4. Lista Provisional / Input de edición directa */}
            {foods.length > 0 && (
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex justify-between">
                        <span>{isEditing ? "Modificar cantidad" : "Ingredientes del plato"}</span>
                        {!isEditing && <span className="text-gray-400 normal-case font-normal">{foods.length}/5</span>}
                    </label>
                    <div className="divide-y divide-gray-100 border border-gray-200/60 bg-gray-50/20 rounded-xl overflow-hidden">
                        {foods.map((f, i) => (
                            <div key={f.foodId} className="flex items-center justify-between p-3 bg-white hover:bg-gray-50/50 transition-colors duration-150">
                                <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                    <span className="text-sm font-semibold text-gray-700 truncate">{f.name}</span>
                                    
                                    {isEditing ? (
                                        <div className="relative w-24 ml-auto">
                                            <input 
                                                type="number"
                                                value={f.grams || ""}
                                                min="1"
                                                onChange={e => handleGramsChangeOnEdit(Number(e.target.value))}
                                                className="w-full pr-6 pl-2 py-1 text-right bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 outline-none focus:bg-white focus:border-emerald-500"
                                            />
                                            <span className="absolute inset-y-0 right-2 flex items-center text-[10px] font-bold text-gray-400">g</span>
                                        </div>
                                    ) : (
                                        <span className="text-[11px] px-2 py-0.5 bg-gray-100 text-gray-500 rounded-lg font-bold shrink-0">
                                            {f.grams}g
                                        </span>
                                    )}
                                </div>
                                
                                {!isEditing && (
                                    <button 
                                        type="button"
                                        onClick={() => removeFood(i)}
                                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 transition-all duration-150 ml-2"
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

            {/* 5. Vista Previa de Macros en vivo */}
            <div className="bg-gray-50 rounded-xl border border-gray-200/60 p-3">
                <MacroPreview foods={foods} />
            </div>

            {/* 6. Botón de Enviar Formulario Dinámico */}
            <button 
                type="button"
                onClick={handleSubmit}
                disabled={foods.length === 0 || (isEditing && (!foods[0]?.grams || foods[0].grams <= 0))}
                className={`w-full py-2.5 text-sm font-bold text-center rounded-xl transition-all duration-200 shadow-sm
                    ${foods.length === 0 || (isEditing && (!foods[0]?.grams || foods[0].grams <= 0))
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
                        : isEditing 
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100 hover:shadow-md'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100 hover:shadow-md'
                    }`}
            >
                {isEditing ? "Actualizar porción" : "Guardar comida"}
            </button>
        </div>
    )
})

export default FoodSearchForm;