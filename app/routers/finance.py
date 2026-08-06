from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
# Importas tus esquemas de Pydantic
from app.schemas.financial import TransactionCreate, TransactionResponse,FinancialAccountResponse,FinancialAccountCreate
from app.services.auth_service import service_get_current_user 
from app.services.finance import service_create_transaction,service_create_account,service_get_accounts,service_get_monthly_summary,service_get_installment_projections
router = APIRouter(prefix="/finance", tags=["Finance"])


# --- ENDPOINTS DE CUENTAS ---

@router.post("/accounts", response_model=FinancialAccountResponse)
def create_account(
    account_data: FinancialAccountCreate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_create_account(db, account_data, current_user)

@router.get("/accounts", response_model=List[FinancialAccountResponse])
def get_accounts(
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_get_accounts(db, current_user)


# --- ENDPOINTS DE TRANSACCIONES ---

@router.post("/transactions", response_model=TransactionResponse)
def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    return service_create_transaction(db, transaction_data, current_user)


# --- ENDPOINTS DE ANALÍTICA Y RENDIMIENTO PREMIUM ---

@router.get("/transactions/monthly-summary")
def get_monthly_summary(
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """Devuelve el Poder de Gasto, ingresos, gastos fijos y variables del mes actual"""
    return service_get_monthly_summary(db, current_user)

@router.get("/installments/projections")
def get_installment_projections(
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):
    """Devuelve cuánta plata ya tiene comprometida el usuario para los próximos meses"""
    return service_get_installment_projections(db, current_user)