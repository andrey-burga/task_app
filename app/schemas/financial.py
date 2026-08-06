from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# ==========================================
# 💳 ESQUEMAS PARA FINANCIAL ACCOUNT
# ==========================================

class FinancialAccountBase(BaseModel):
    name: str = Field(..., example="Visa Premium", min_length=1)
    type: str = Field(..., example="CREDIT") # DEBIT, CREDIT, CASH
    balance: float = Field(0.0, example=1500.50)
    credit_limit: Optional[float] = Field(None, example=2000.0)
    cutoff_day: Optional[int] = Field(None, ge=1, le=31, example=15)
    payment_deadline_day: Optional[int] = Field(None, ge=1, le=31, example=5)

class FinancialAccountCreate(FinancialAccountBase):
    pass

class FinancialAccountResponse(FinancialAccountBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True


# ==========================================
# 🔄 ESQUEMAS PARA INSTALLMENT PLAN (CUOTAS)
# ==========================================

class InstallmentPlanBase(BaseModel):
    total_months: int = Field(..., ge=1, example=3)
    current_month: int = Field(1, ge=1, example=1)
    monthly_amount: float = Field(..., gt=0, example=20.0)
    interest_rate: float = Field(0.0, ge=0, example=0.0)

class InstallmentPlanCreate(InstallmentPlanBase):
    pass

class InstallmentPlanResponse(InstallmentPlanBase):
    id: int
    transaction_id: int

    class Config:
        from_attributes = True


# ==========================================
# 💰 ESQUEMAS PARA TRANSACTION (GASTO FLASH)
# ==========================================

class TransactionBase(BaseModel):
    account_id: int = Field(..., example=1)
    amount: float = Field(..., gt=0, example=60.0)
    type: str = Field(..., example="EXPENSE") # INCOME o EXPENSE
    category: str = Field(..., example="FOOD") # FOOD, HEALTH, etc.
    description: Optional[str] = Field(None, example="Cena en restaurante")
    date: Optional[datetime] = Field(default_factory=datetime.utcnow)
    is_installment: bool = Field(False, example=False)

class TransactionCreate(TransactionBase):
    # Si el frontend envía 'is_installment' en True, opcionalmente puede mandar los detalles de las cuotas
    installment_details: Optional[InstallmentPlanCreate] = None

class TransactionResponse(TransactionBase):
    id: int
    user_id: int
    # Incluimos los detalles del plan de cuotas en la respuesta si existen
    installment_plan: Optional[InstallmentPlanResponse] = None

    class Config:
        from_attributes = True