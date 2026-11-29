import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage, parsePlanUpgradeError } from "../../../api/client";
import { useUpgradeModal } from "../../billing/UpgradeModalContext";
import { financeService } from "../services/financeService";

export function useFinance() {
  const queryClient = useQueryClient();
  const { openUpgradeModal } = useUpgradeModal();

  const invalidateFinance = () => {
    queryClient.invalidateQueries({ queryKey: ["finance"] });
  };

  const accountsQuery = useQuery({
    queryKey: ["finance", "accounts"],
    queryFn: financeService.getAccounts,
  });

  const summaryQuery = useQuery({
    queryKey: ["finance", "summary"],
    queryFn: () => financeService.getMonthlySummary(),
  });

  const transactionsQuery = useQuery({
    queryKey: ["finance", "transactions"],
    queryFn: () => financeService.getTransactions(),
  });

  const installmentsQuery = useQuery({
    queryKey: ["finance", "installments"],
    queryFn: financeService.getInstallments,
  });

  const projectionsQuery = useQuery({
    queryKey: ["finance", "projections"],
    queryFn: financeService.getInstallmentProjections,
    retry: false,
  });

  const projectionsUpgradeError = parsePlanUpgradeError(projectionsQuery.error);

  const createAccountMutation = useMutation({
    mutationFn: financeService.createAccount,
    onSuccess: () => {
      invalidateFinance();
      toast.success("Cuenta creada correctamente.");
    },
    onError: (err) => {
      const upgradeErr = parsePlanUpgradeError(err);
      if (upgradeErr) {
        openUpgradeModal({
          requiredPlan: upgradeErr.requiredPlan,
          feature: upgradeErr.feature || "finance_multiple_accounts",
          reason: upgradeErr.detail,
        });
        return;
      }
      toast.error(getApiErrorMessage(err, "No se pudo crear la cuenta."));
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: financeService.deleteAccount,
    onSuccess: () => {
      invalidateFinance();
      toast.success("Cuenta eliminada.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "No se pudo eliminar la cuenta."));
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: financeService.createTransaction,
    onSuccess: () => {
      invalidateFinance();
      toast.success("Movimiento registrado.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Error al registrar el movimiento."));
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: financeService.deleteTransaction,
    onSuccess: () => {
      invalidateFinance();
      toast.success("Movimiento eliminado y saldo ajustado.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "No se pudo eliminar el movimiento."));
    },
  });

  const createInstallmentMutation = useMutation({
    mutationFn: financeService.createInstallment,
    onSuccess: () => {
      invalidateFinance();
      toast.success("Plan en cuotas registrado.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "No se pudo crear el plan de cuotas."));
    },
  });

  const payInstallmentMutation = useMutation({
    mutationFn: financeService.payInstallment,
    onSuccess: () => {
      invalidateFinance();
      toast.success("Cuota marcada como pagada.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "No se pudo actualizar la cuota."));
    },
  });

  const deleteInstallmentMutation = useMutation({
    mutationFn: financeService.deleteInstallment,
    onSuccess: () => {
      invalidateFinance();
      toast.success("Plan eliminado.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "No se pudo eliminar el plan."));
    },
  });

  const accounts = accountsQuery.data ?? [];
  const totalBalance = Number(
    accounts.reduce((acc, item) => acc + item.balance, 0).toFixed(2)
  );

  return {
    accounts,
    totalBalance,
    summary: summaryQuery.data ?? {
      income: 0,
      fixed_expenses: 0,
      variable_expenses: 0,
      spending_power: 0,
    },
    transactions: transactionsQuery.data ?? [],
    installments: installmentsQuery.data ?? [],
    projections: projectionsQuery.data ?? [],
    projectionsLocked: Boolean(projectionsUpgradeError),
    projectionsLockReason: projectionsUpgradeError?.detail ?? null,
    loading:
      accountsQuery.isLoading ||
      summaryQuery.isLoading ||
      transactionsQuery.isLoading ||
      installmentsQuery.isLoading ||
      projectionsQuery.isLoading,
    createAccount: createAccountMutation.mutateAsync,
    deleteAccount: deleteAccountMutation.mutateAsync,
    createTransaction: createTransactionMutation.mutateAsync,
    deleteTransaction: deleteTransactionMutation.mutateAsync,
    createInstallment: createInstallmentMutation.mutateAsync,
    payInstallment: payInstallmentMutation.mutateAsync,
    deleteInstallment: deleteInstallmentMutation.mutateAsync,
    isMutating:
      createAccountMutation.isPending ||
      createTransactionMutation.isPending ||
      createInstallmentMutation.isPending,
  };
}
