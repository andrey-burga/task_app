import React, { useMemo, useState } from "react";
import {
  Wallet,
  Plus,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  CalendarClock,
  CheckCircle2,
  Landmark,
  Filter,
  Lock,
  Sparkles,
} from "lucide-react";
import { getEffectiveUserPlan, useAuth } from "../../../context/AuthContext";
import { useUpgradeModal } from "../../billing/UpgradeModalContext";
import { useFinance } from "../hooks/useFinance";

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  debit: "Débito / Corriente",
  savings: "Ahorros",
  credit: "Tarjeta de Crédito",
  cash: "Efectivo",
};

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);

export default function FinancePage() {
  const { user } = useAuth();
  const { openUpgradeModal } = useUpgradeModal();
  const isFreePlan = getEffectiveUserPlan(user) === "free";

  const {
    accounts,
    totalBalance,
    summary,
    transactions,
    installments,
    projections,
    projectionsLocked,
    projectionsLockReason,
    loading,
    createAccount,
    deleteAccount,
    createTransaction,
    deleteTransaction,
    createInstallment,
    payInstallment,
    deleteInstallment,
    isMutating,
  } = useFinance();

  const [txTypeFilter, setTxTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [txAccountFilter, setTxAccountFilter] = useState<string>("all");

  const [showAccountForm, setShowAccountForm] = useState(false);
  const [accName, setAccName] = useState("");
  const [accType, setAccType] = useState("debit");
  const [accBalance, setAccBalance] = useState("");
  const [accCreditLimit, setAccCreditLimit] = useState("");

  const [txAccountId, setTxAccountId] = useState<string>("");
  const [txType, setTxType] = useState<"income" | "expense">("expense");
  const [txAmount, setTxAmount] = useState("");
  const [txCategory, setTxCategory] = useState("Alimentación");
  const [txDescription, setTxDescription] = useState("");
  const [txIsFixed, setTxIsFixed] = useState(false);
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split("T")[0]);

  const [showInstallmentForm, setShowInstallmentForm] = useState(false);
  const [instDesc, setInstDesc] = useState("");
  const [instTotal, setInstTotal] = useState("");
  const [instCount, setInstCount] = useState("6");
  const [instPaid, setInstPaid] = useState("0");
  const [instAccountId, setInstAccountId] = useState("");

  const activeAccountId = txAccountId || (accounts[0]?.id ? String(accounts[0].id) : "");

  const accountNameMap = useMemo(() => {
    const map = new Map<number, string>();
    accounts.forEach((a) => map.set(a.id, a.name));
    return map;
  }, [accounts]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (txTypeFilter !== "all" && t.type !== txTypeFilter) return false;
      if (txAccountFilter !== "all" && t.account_id !== Number(txAccountFilter)) return false;
      return true;
    });
  }, [transactions, txTypeFilter, txAccountFilter]);

  const totalMonthlyInstallmentsDue = projections[0]?.total_due ?? 0;

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) return;
    try {
      await createAccount({
        name: accName.trim(),
        type: accType,
        balance: Number(accBalance || 0),
        credit_limit: accType === "credit" && accCreditLimit ? Number(accCreditLimit) : null,
      });
      setAccName("");
      setAccBalance("");
      setAccCreditLimit("");
      setShowAccountForm(false);
    } catch {
      // Handled by useFinance mutation onError (including 402 upgrade modal)
    }
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAccountId || !txAmount || Number(txAmount) <= 0) return;
    await createTransaction({
      account_id: Number(activeAccountId),
      amount: Number(txAmount),
      type: txType,
      category: txCategory.trim() || "General",
      description: txDescription.trim(),
      is_fixed: txIsFixed,
      date: txDate,
    });
    setTxAmount("");
    setTxDescription("");
  };

  const handleCreateInstallment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instDesc.trim() || !instTotal || Number(instTotal) <= 0) return;
    await createInstallment({
      account_id: instAccountId ? Number(instAccountId) : null,
      description: instDesc.trim(),
      total_amount: Number(instTotal),
      installments_count: Number(instCount),
      paid_installments: Number(instPaid || 0),
    });
    setInstDesc("");
    setInstTotal("");
    setInstCount("6");
    setInstPaid("0");
    setShowInstallmentForm(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-white border border-slate-200/80 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const totalExpenses = summary.fixed_expenses + summary.variable_expenses;

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Finanzas Personales
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Controla tus cuentas, flujo mensual de ingresos y gastos, y compromisos en cuotas.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (isFreePlan && accounts.length >= 1) {
                openUpgradeModal({
                  requiredPlan: "pro",
                  feature: "finance_multiple_accounts",
                  reason:
                    "El plan Esencial incluye 1 cuenta financiera. Mejora a Kawsay Pro para gestionar cuentas y tarjetas ilimitadas.",
                });
                return;
              }
              setShowAccountForm((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
          >
            {isFreePlan && accounts.length >= 1 ? (
              <Lock className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <Landmark className="w-4 h-4 text-slate-500" />
            )}
            <span>Nueva Cuenta</span>
          </button>
          <button
            type="button"
            onClick={() => setShowInstallmentForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Registrar Cuotas</span>
          </button>
        </div>
      </div>

      {/* ZONE 1: TOP KPI SUMMARY STRIP */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Balance Total</span>
            <Wallet className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(totalBalance)}
          </p>
          <p className="mt-1 text-xs text-slate-500">{accounts.length} cuenta(s) conectadas</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Ingresos del Mes</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-600 tabular-nums">
            {formatCurrency(summary.income)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Flujo mensual positivo</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Gastos del Mes</span>
            <ArrowDownRight className="w-4 h-4 text-rose-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-rose-600 tabular-nums">
            {formatCurrency(totalExpenses)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Fijos {formatCurrency(summary.fixed_expenses)} · Var. {formatCurrency(summary.variable_expenses)}
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Disponible / Cuotas</span>
            <CalendarClock className="w-4 h-4 text-violet-600" />
          </div>
          <p
            className={`mt-3 text-2xl font-bold tabular-nums ${
              summary.spending_power >= 0 ? "text-slate-900" : "text-rose-600"
            }`}
          >
            {formatCurrency(summary.spending_power)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Cuotas este mes: {formatCurrency(totalMonthlyInstallmentsDue)}
          </p>
        </div>
      </section>

      {/* Collapsible Forms */}
      {showAccountForm && (
        <form
          onSubmit={handleCreateAccount}
          className="bg-white border border-slate-200/80 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nombre de cuenta</label>
            <input
              type="text"
              required
              placeholder="Ej: Cuenta Ahorros"
              value={accName}
              onChange={(e) => setAccName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tipo</label>
            <select
              value={accType}
              onChange={(e) => setAccType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
            >
              <option value="debit">Débito / Corriente</option>
              <option value="savings">Ahorros</option>
              <option value="credit">Tarjeta de Crédito</option>
              <option value="cash">Efectivo</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Saldo actual</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={accBalance}
              onChange={(e) => setAccBalance(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Límite crédito (opcional)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              disabled={accType !== "credit"}
              placeholder="Ej: 2500"
              value={accCreditLimit}
              onChange={(e) => setAccCreditLimit(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 disabled:opacity-50 outline-none tabular-nums"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isMutating}
              className="flex-1 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Guardar Cuenta
            </button>
            <button
              type="button"
              onClick={() => setShowAccountForm(false)}
              className="py-2 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {showInstallmentForm && (
        <form
          onSubmit={handleCreateInstallment}
          className="bg-white border border-slate-200/80 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Descripción</label>
            <input
              type="text"
              required
              placeholder="Ej: Equipamiento deportivo"
              value={instDesc}
              onChange={(e) => setInstDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Monto total</label>
            <input
              type="number"
              step="0.01"
              min="1"
              required
              placeholder="600.00"
              value={instTotal}
              onChange={(e) => setInstTotal(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cuotas totales</label>
            <input
              type="number"
              min="1"
              max="60"
              required
              value={instCount}
              onChange={(e) => setInstCount(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Pagadas</label>
            <input
              type="number"
              min="0"
              value={instPaid}
              onChange={(e) => setInstPaid(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none tabular-nums"
            />
          </div>
          <div className="flex gap-2">
            <select
              aria-label="Cuenta asociada"
              value={instAccountId}
              onChange={(e) => setInstAccountId(e.target.value)}
              className="hidden"
            />
            <button
              type="submit"
              disabled={isMutating}
              className="flex-1 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Crear Plan
            </button>
            <button
              type="button"
              onClick={() => setShowInstallmentForm(false)}
              className="py-2 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* ZONE 2: PRIMARY INTERACTIVE WORKSPACE (Ledger + Side Action Forms) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Historial de Movimientos</h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {filteredTransactions.length} movimiento(s) registrados
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value as "all" | "income" | "expense")}
                aria-label="Filtrar tipo de movimiento"
                className="px-3 py-1.5 text-xs font-medium border border-slate-200/80 rounded-xl bg-slate-50 outline-none"
              >
                <option value="all">Todos los tipos</option>
                <option value="income">Solo Ingresos</option>
                <option value="expense">Solo Gastos</option>
              </select>
              <select
                value={txAccountFilter}
                onChange={(e) => setTxAccountFilter(e.target.value)}
                aria-label="Filtrar por cuenta"
                className="px-3 py-1.5 text-xs font-medium border border-slate-200/80 rounded-xl bg-slate-50 outline-none"
              >
                <option value="all">Todas las cuentas</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No hay movimientos que coincidan con el filtro actual.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-3.5">Fecha</th>
                    <th className="px-6 py-3.5">Detalle</th>
                    <th className="px-6 py-3.5">Cuenta</th>
                    <th className="px-6 py-3.5 text-right">Monto</th>
                    <th className="px-6 py-3.5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-800">
                          {tx.description || tx.category}
                        </p>
                        <p className="text-xs text-slate-500">
                          {tx.category} · {tx.is_fixed ? "Fijo" : "Variable"}
                        </p>
                      </td>
                      <td className="px-6 py-3.5 text-xs font-medium text-slate-600">
                        {accountNameMap.get(tx.account_id) ?? `Cuenta #${tx.account_id}`}
                      </td>
                      <td
                        className={`px-6 py-3.5 text-right font-bold tabular-nums whitespace-nowrap ${
                          tx.type === "income" ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteTransaction(tx.id)}
                          title="Eliminar movimiento"
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Side Action Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Mis Cuentas</h2>
            {accounts.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                Aún no registras cuentas financieras.
              </p>
            ) : (
              <div className="space-y-2.5">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{acc.name}</p>
                      <p className="text-xs text-slate-500">
                        {ACCOUNT_TYPE_LABELS[acc.type] || acc.type}
                        {acc.credit_limit ? ` · Límite ${formatCurrency(acc.credit_limit)}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-bold tabular-nums ${
                          acc.balance >= 0 ? "text-slate-900" : "text-rose-600"
                        }`}
                      >
                        {formatCurrency(acc.balance)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteAccount(acc.id)}
                        title="Eliminar cuenta"
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleCreateTransaction}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Registrar Movimiento</h2>
              <div className="grid grid-cols-2 bg-slate-100 p-0.5 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTxType("expense")}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    txType === "expense" ? "bg-white text-rose-600 shadow-2xs" : "text-slate-500"
                  }`}
                >
                  Gasto
                </button>
                <button
                  type="button"
                  onClick={() => setTxType("income")}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    txType === "income" ? "bg-white text-emerald-600 shadow-2xs" : "text-slate-500"
                  }`}
                >
                  Ingreso
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Cuenta</label>
                <select
                  value={activeAccountId}
                  onChange={(e) => setTxAccountId(e.target.value)}
                  disabled={accounts.length === 0}
                  className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatCurrency(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Monto</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Fecha</label>
                  <input
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Categoría</label>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
                >
                  <option value="Alimentación">Alimentación</option>
                  <option value="Vivienda">Vivienda</option>
                  <option value="Deporte">Deporte y Salud</option>
                  <option value="Transporte">Transporte</option>
                  <option value="Salario">Salario / Honorarios</option>
                  <option value="Servicios">Servicios</option>
                  <option value="Otros">Otros</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Descripción</label>
                <input
                  type="text"
                  placeholder="Ej: Compra semanal de alimentos"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={txIsFixed}
                  onChange={(e) => setTxIsFixed(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Movimiento fijo / recurrente mensual</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={accounts.length === 0 || isMutating}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir Movimiento</span>
            </button>
          </form>
        </div>
      </div>

      {/* ZONE 3: HISTORICAL / ANALYTICAL VIEW (Installment Plans & 6-Month Projections) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Planes en Cuotas</h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {installments.length} activo(s)
            </span>
          </div>

          {installments.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">
              Sin compras en cuotas activas.
            </p>
          ) : (
            <div className="space-y-3">
              {installments.map((plan) => {
                const pct = Math.round(
                  (plan.paid_installments / plan.installments_count) * 100
                );
                const isCompleted = plan.remaining_installments === 0;
                return (
                  <div
                    key={plan.id}
                    className="p-4 rounded-xl border border-slate-200/80 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{plan.description}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {plan.paid_installments}/{plan.installments_count} cuotas ·{" "}
                          {formatCurrency(plan.monthly_amount)}/mes
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {!isCompleted && (
                          <button
                            type="button"
                            onClick={() => payInstallment(plan.id)}
                            title="Registrar 1 cuota pagada"
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteInstallment(plan.id)}
                          title="Eliminar plan"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                      <span>Restante: {formatCurrency(plan.remaining_balance)}</span>
                      <span>Total: {formatCurrency(plan.total_amount)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Proyección de Cuotas (6 meses)</h2>
              <p className="text-xs text-slate-500">
                Compromiso mensual estimado según planes activos
              </p>
            </div>
            {projectionsLocked && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-lg shrink-0">
                <Lock className="w-3 h-3" />
                <span>Pro</span>
              </span>
            )}
          </div>

          {projectionsLocked ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-emerald-700 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">
                  Proyección financiera a 6 meses bloqueada
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {projectionsLockReason ||
                    "Anticipa tus cuotas mensuales futuras con Kawsay Pro."}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openUpgradeModal({
                    requiredPlan: "pro",
                    feature: "finance_installment_projections",
                    reason:
                      projectionsLockReason ||
                      "Las proyecciones de cuotas a 6 meses están disponibles en Kawsay Pro.",
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Desbloquear con Kawsay Pro</span>
              </button>
            </div>
          ) : projections.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">
              Sin cuotas pendientes proyectadas.
            </p>
          ) : (
            <div className="space-y-2.5">
              {projections.map((m) => (
                <div
                  key={m.month}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{m.label}</p>
                    <p className="text-xs text-slate-500">
                      {m.active_plans} cuota(s) programada(s)
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatCurrency(m.total_due)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
