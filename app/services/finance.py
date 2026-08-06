from sqlalchemy.orm import Session
from app.schemas.financial import TransactionCreate,FinancialAccountCreate
from fastapi import HTTPException, status
from app.repositories.finance_repository import repository_create_installment_plan,repository_create_transaction,repository_get_account_by_id,repository_update_account_balance,repository_create_account,repository_get_accounts_by_user,repository_get_transactions_by_month,repository_get_active_installment_plans
from fastapi import HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import calendar


def service_create_transaction(db: Session, transaction_data: TransactionCreate, current_user):
    # 1. Verificar que la cuenta financiera exista y pertenezca al usuario
    account = repository_get_account_by_id(db, transaction_data.account_id, current_user.id)
    if not account:
        raise HTTPException(status_code=404, detail="Financial account not found")

    # 2. Convertir el esquema Pydantic a diccionario
    tx_dict = transaction_data.model_dump()
    # Extraemos los detalles de cuotas para que no ensucien la creación de la Transaction
    installment_details = tx_dict.pop("installment_details", None)

    # 3. Guardar la transacción base en la BD
    transaction = repository_create_transaction(db, tx_dict, current_user.id)

    # 4. Lógica de Negocio: Actualizar el balance de la cuenta/tarjeta
    if transaction.type == "EXPENSE":
        # Si es tarjeta de crédito, incrementa la deuda total. Si es débito/efectivo, resta dinero.
        if account.type == "CREDIT":
            account.balance += transaction.amount
        else:
            account.balance -= transaction.amount
    elif transaction.type == "INCOME":
        # Si es un ingreso, aumenta el débito o disminuye la deuda de la tarjeta
        if account.type == "CREDIT":
            account.balance -= transaction.amount
        else:
            account.balance += transaction.amount
            
    repository_update_account_balance(db, account)

    # 5. Lógica de Negocio: Si es compra a cuotas, creamos el InstallmentPlan
    if transaction.is_installment and installment_details:
        # Calculamos la cuota mensual de forma exacta (monto total / meses)
        monthly_amount = transaction.amount / installment_details["total_months"]
        
        plan_dict = {
            "total_months": installment_details["total_months"],
            "current_month": 1,
            "monthly_amount": monthly_amount,
            "interest_rate": installment_details.get("interest_rate", 0.0)
        }
        repository_create_installment_plan(db, plan_dict, transaction.id)

    # Refrescamos la transacción para que SQLAlchemy cargue la relación 'installment_plan' en la respuesta
    db.refresh(transaction)
    return transaction


def service_create_account(db: Session, account_data: FinancialAccountCreate, current_user):
    account_dict = account_data.model_dump()
    return repository_create_account(db, account_dict, current_user.id)

def service_get_accounts(db: Session, current_user):
    return repository_get_accounts_by_user(db, current_user.id)

def service_get_monthly_summary(db: Session, current_user):
    now = datetime.utcnow()
    
    # 1. Traer transacciones normales del mes actual
    transactions = repository_get_transactions_by_month(db, current_user.id, now.year, now.month)
    
    total_income = 0.0
    total_normal_expense = 0.0
    
    for tx in transactions:
        if tx.type == "INCOME":
            total_income += tx.amount
        elif tx.type == "EXPENSE" and not tx.is_installment:
            total_normal_expense += tx.amount

    # 2. Traer todos los planes de cuotas activos del usuario (no importa de qué mes sea la compra)
    active_plans = repository_get_active_installment_plans(db, current_user.id)
    total_installments_expense = 0.0
    
    for plan in active_plans:
        # Lógica de negocio: Calculamos si el plan afecta al mes actual basado en la fecha de la transacción
        tx_date = plan.transaction.date
        months_passed = (now.year - tx_date.year) * 12 + (now.month - tx_date.month)
        
        # Si los meses transcurridos están dentro del rango del plan, se cobra la cuota este mes
        if 0 <= months_passed < plan.total_months:
            total_installments_expense += plan.monthly_amount

    total_expense = total_normal_expense + total_installments_expense
    poder_de_gasto = total_income - total_expense

    return {
        "month": now.month,
        "year": now.year,
        "total_income": total_income,
        "total_expense": total_expense,
        "normal_expenses": total_normal_expense,
        "installment_expenses": total_installments_expense,
        "poder_de_gasto": poder_de_gasto
    }

def service_get_installment_projections(db: Session, current_user):
    now = datetime.utcnow()
    active_plans = repository_get_active_installment_plans(db, current_user.id)
    
    # Vamos a proyectar los próximos 6 meses
    projections = {}
    
    for i in range(6):
        # Calcular mes y año futuro
        target_month = now.month + i
        target_year = now.year
        if target_month > 12:
            target_month -= 12
            target_year += 1
            
        month_name = calendar.month_name[target_month]
        projections[f"{month_name} {target_year}"] = 0.0
        
        for plan in active_plans:
            tx_date = plan.transaction.date
            months_passed = (target_year - tx_date.year) * 12 + (target_month - tx_date.month)
            
            if 0 <= months_passed < plan.total_months:
                projections[f"{month_name} {target_year}"] += plan.monthly_amount
                
    return projections