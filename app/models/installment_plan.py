from sqlalchemy import Column, Integer, Float, ForeignKey 
from sqlalchemy.orm import relationship
 
from app.database import Base

class InstallmentPlan(Base):
    __tablename__ = "installment_plans"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    total_months = Column(Integer, nullable=False)    # A cuántas cuotas se difirió (ej: 3)
    current_month = Column(Integer, nullable=False, default=1)  # Cuota actual
    monthly_amount = Column(Float, nullable=False)    # Monto exacto de la cuota mensual
    interest_rate = Column(Float, nullable=False, default=0.0)

    # Relaciones
    transaction = relationship("Transaction", back_populates="installment_plan")