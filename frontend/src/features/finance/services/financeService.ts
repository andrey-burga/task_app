import { api } from "../../../api/client";

export interface FinancialAccount {
  id: number;
  user_id: number;
  name: string;
  type: string;
  balance: number;
  credit_limit?: number | null;
}

export interface FinancialTransaction {
  id: number;
  user_id: number;
  account_id: number;
  amount: number;
  type: "income" | "expense";
  category: string;
  description: string;
  is_fixed: boolean;
  date: string;
}

export interface MonthlySummary {
  month?: string;
  income: number;
  fixed_expenses: number;
  variable_expenses: number;
  spending_power: number;
}

export interface InstallmentPlan {
  id: number;
  user_id: number;
  account_id: number | null;
  description: string;
  total_amount: number;
  installments_count: number;
  paid_installments: number;
  interest_rate: number;
  start_date: string;
  monthly_amount: number;
  remaining_installments: number;
  remaining_balance: number;
}

export interface InstallmentProjectionItem {
  plan_id: number;
  description: string;
  installment_number: number;
  installments_count: number;
  amount: number;
}

export interface InstallmentProjectionMonth {
  month: string;
  label: string;
  total_due: number;
  active_plans: number;
  items: InstallmentProjectionItem[];
}

export const financeService = {
  async getAccounts(): Promise<FinancialAccount[]> {
    const res = await api.get<FinancialAccount[]>("/finance/accounts");
    return res.data;
  },

  async createAccount(payload: {
    name: string;
    type: string;
    balance: number;
    credit_limit?: number | null;
  }): Promise<FinancialAccount> {
    const res = await api.post<FinancialAccount>("/finance/accounts", payload);
    return res.data;
  },

  async deleteAccount(accountId: number): Promise<void> {
    await api.delete(`/finance/accounts/${accountId}`);
  },

  async getTransactions(filters?: { account_id?: number; type?: string }): Promise<FinancialTransaction[]> {
    const res = await api.get<FinancialTransaction[]>("/finance/transactions", {
      params: filters,
    });
    return res.data;
  },

  async createTransaction(payload: {
    account_id: number;
    amount: number;
    type: "income" | "expense";
    category: string;
    description: string;
    is_fixed: boolean;
    date?: string;
  }): Promise<FinancialTransaction> {
    const res = await api.post<FinancialTransaction>("/finance/transactions", payload);
    return res.data;
  },

  async deleteTransaction(txId: number): Promise<void> {
    await api.delete(`/finance/transactions/${txId}`);
  },

  async getMonthlySummary(month?: string): Promise<MonthlySummary> {
    const res = await api.get<MonthlySummary>("/finance/transactions/monthly-summary", {
      params: month ? { month } : undefined,
    });
    return res.data;
  },

  async getInstallments(): Promise<InstallmentPlan[]> {
    const res = await api.get<InstallmentPlan[]>("/finance/installments");
    return res.data;
  },

  async createInstallment(payload: {
    account_id?: number | null;
    description: string;
    total_amount: number;
    installments_count: number;
    paid_installments?: number;
    interest_rate?: number;
    start_date?: string;
  }): Promise<InstallmentPlan> {
    const res = await api.post<InstallmentPlan>("/finance/installments", payload);
    return res.data;
  },

  async payInstallment(planId: number): Promise<void> {
    await api.patch(`/finance/installments/${planId}/pay`);
  },

  async deleteInstallment(planId: number): Promise<void> {
    await api.delete(`/finance/installments/${planId}`);
  },

  async getInstallmentProjections(): Promise<InstallmentProjectionMonth[]> {
    const res = await api.get<InstallmentProjectionMonth[]>("/finance/installments/projections");
    return res.data;
  },
};
