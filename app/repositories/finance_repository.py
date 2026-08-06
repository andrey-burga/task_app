from app.models.financial_account import FinancialAccount
from app.models.transaction import Transaction
from app.models.installment_plan import InstallmentPlan

from sqlalchemy.orm import Session
from sqlalchemy import extract



def repository_get_account_by_id(db: Session, account_id: int, user_id: int):
    return (
        db.query(FinancialAccount)
        .filter(FinancialAccount.id == account_id, FinancialAccount.user_id == user_id)
        .first()
    )

def repository_create_transaction(db: Session, tx_dict: dict, user_id: int):
    transaction = Transaction(
        **tx_dict,
        user_id=user_id
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction

def repository_update_account_balance(db: Session, account: FinancialAccount):
    # El objeto ya viene modificado desde el servicio, solo hacemos commit
    db.commit()
    db.refresh(account)
    return account

def repository_create_installment_plan(db: Session, plan_dict: dict, transaction_id: int):
    plan = InstallmentPlan(
        **plan_dict,
        transaction_id=transaction_id
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


def repository_create_account(db: Session, account_dict: dict, user_id: int):
    account = FinancialAccount(**account_dict, user_id=user_id)
    db.add(account)
    db.commit()
    db.refresh(account)
    return account

def repository_get_accounts_by_user(db: Session, user_id: int):
    return db.query(FinancialAccount).filter(FinancialAccount.user_id == user_id).all()

def repository_get_transactions_by_month(db: Session, user_id: int, year: int, month: int):
    return (
        db.query(Transaction)
        .filter(
            Transaction.user_id == user_id,
            extract('year', Transaction.date) == year,
            extract('month', Transaction.date) == month
        )
        .all()
    )

def repository_get_active_installment_plans(db: Session, user_id: int):
    """Trae todos los planes de cuotas que pertenezcan al usuario mediante Join"""
    return (
        db.query(InstallmentPlan)
        .join(Transaction)
        .filter(Transaction.user_id == user_id)
        .all()
    )