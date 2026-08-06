from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey 
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    account_id = Column(Integer, ForeignKey("financial_accounts.id", ondelete="CASCADE"), nullable=False)
    
    amount = Column(Float, nullable=False)
    type = Column(String, nullable=False)  # INCOME (Ingreso) o EXPENSE (Gasto)
    category = Column(String, nullable=False)  # FOOD, HEALTH, ENTERTAINMENT, etc.
    description = Column(String, nullable=True)
    date = Column(DateTime, nullable=False, default=datetime.utcnow)
    
    # Control de cuotas
    is_installment = Column(Boolean, nullable=False, default=False)

    # Relaciones
    user = relationship("User", back_populates="transactions")
    account = relationship("FinancialAccount", back_populates="transactions")
    # Relación 1:1 con el plan de cuotas si aplica
    installment_plan = relationship("InstallmentPlan", back_populates="transaction", uselist=False, cascade="all, delete-orphan")
