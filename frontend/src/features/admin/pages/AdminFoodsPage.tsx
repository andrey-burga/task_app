import React, { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Check, X, Database, Filter } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import {
  adminService,
  type FoodCatalogItem,
  type FoodCatalogPayload,
} from '../services/adminService';
import { getApiErrorMessage } from '../../../api/client';

const EMPTY_FORM: FoodCatalogPayload = {
  name: '',
  calories_per_100g: 0,
  protein_per_100g: 0,
  carbs_per_100g: 0,
  fats_per_100g: 0,
};

export const AdminFoodsPage: React.FC = () => {
  const [foods, setFoods] = useState<FoodCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodCatalogItem | null>(null);
  const [form, setForm] = useState<FoodCatalogPayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    adminService
      .getAllFoods()
      .then((data) => {
        if (active) {
          setFoods(data);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError('No se pudo cargar la base de alimentos.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return foods;
    return foods.filter((item) => item.name.toLowerCase().includes(q));
  }, [foods, search]);

  const openCreateModal = () => {
    setEditingFood(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (food: FoodCatalogItem) => {
    setEditingFood(food);
    setForm({
      name: food.name,
      calories_per_100g: food.calories_per_100g,
      protein_per_100g: food.protein_per_100g,
      carbs_per_100g: food.carbs_per_100g,
      fats_per_100g: food.fats_per_100g,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('El nombre del alimento es obligatorio.');
      return;
    }

    try {
      setSaving(true);
      const payload: FoodCatalogPayload = {
        name: form.name.trim(),
        calories_per_100g: Number(form.calories_per_100g) || 0,
        protein_per_100g: Number(form.protein_per_100g) || 0,
        carbs_per_100g: Number(form.carbs_per_100g) || 0,
        fats_per_100g: Number(form.fats_per_100g) || 0,
      };

      if (editingFood) {
        const updated = await adminService.updateFood(editingFood.id, payload);
        setFoods((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
        toast.success('Alimento actualizado');
      } else {
        const created = await adminService.createFood(payload);
        setFoods((prev) => [created, ...prev]);
        toast.success('Alimento agregado al catálogo');
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'No se pudo guardar el alimento.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (foodId: number) => {
    try {
      await adminService.deleteFood(foodId);
      setFoods((prev) => prev.filter((f) => f.id !== foodId));
      setConfirmDeleteId(null);
      toast.success('Alimento eliminado del catálogo');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Error al eliminar el alimento.'));
    }
  };

  return (
    <AdminLayout pageTitle="Base de Alimentos">
      <div className="space-y-6">
        {/* KPI Strip + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white px-5 py-4 rounded-2xl border border-slate-200/80 flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 block">Total Alimentos</span>
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {foods.length}
                </span>
              </div>
            </div>

            <div className="bg-white px-5 py-4 rounded-2xl border border-slate-200/80 flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <Filter className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 block">Mostrando</span>
                <span className="text-2xl font-bold text-emerald-700 tabular-nums">
                  {filteredFoods.length}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors self-start sm:self-center cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Alimento</span>
          </button>
        </div>

        {/* Buscador */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar alimento en la base..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-colors"
            />
          </div>
        </div>

        {loading && (
          <div className="text-center py-14 bg-white rounded-2xl border border-slate-200/80 text-slate-500 text-sm">
            Cargando catálogo de alimentos...
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-10 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm font-medium">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Alimento (100g)</th>
                    <th className="px-6 py-4">Calorías</th>
                    <th className="px-6 py-4">Proteína</th>
                    <th className="px-6 py-4">Carbohidratos</th>
                    <th className="px-6 py-4">Grasas</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredFoods.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400">
                        No se encontraron alimentos con esa búsqueda.
                      </td>
                    </tr>
                  ) : (
                    filteredFoods.map((food) => (
                      <tr key={food.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900">{food.name}</td>
                        <td className="px-6 py-4 tabular-nums font-semibold text-slate-800">
                          {food.calories_per_100g} kcal
                        </td>
                        <td className="px-6 py-4 tabular-nums text-slate-600">
                          {food.protein_per_100g} g
                        </td>
                        <td className="px-6 py-4 tabular-nums text-slate-600">
                          {food.carbs_per_100g} g
                        </td>
                        <td className="px-6 py-4 tabular-nums text-slate-600">
                          {food.fats_per_100g} g
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          {confirmDeleteId === food.id ? (
                            <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1">
                              <span className="text-xs font-semibold text-rose-700 mr-1">
                                ¿Eliminar?
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDelete(food.id)}
                                className="p-1 text-rose-700 hover:bg-rose-100 rounded-lg cursor-pointer"
                                aria-label="Confirmar"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                                aria-label="Cancelar"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(food)}
                                className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer"
                                title="Editar alimento"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(food.id)}
                                className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                                title="Eliminar alimento"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Alimento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="bg-white border border-slate-200/80 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingFood ? 'Editar alimento' : 'Nuevo alimento'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Información nutricional estandarizada por cada 100 gramos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nombre del Alimento
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Pechuga de pavo a la plancha"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Calorías (kcal)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={form.calories_per_100g}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, calories_per_100g: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Proteína (g)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={form.protein_per_100g}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, protein_per_100g: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Carbohidratos (g)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={form.carbs_per_100g}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, carbs_per_100g: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Grasas (g)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={form.fats_per_100g}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fats_per_100g: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Guardando...' : editingFood ? 'Guardar Cambios' : 'Crear Alimento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
