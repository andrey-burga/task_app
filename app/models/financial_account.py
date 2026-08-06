from sqlalchemy import Column, Integer, String, Float , ForeignKey 
from sqlalchemy.orm import relationship
 
from app.database import Base

class FinancialAccount(Base):
    __tablename__ = "financial_accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)  # Ej: "Visa Premium", "Efectivo"
    
    # DEBIT, CREDIT, CASH
    type = Column(String, nullable=False, default="DEBIT") 
    
    # Balance actual (Para Débito es su dinero; para Crédito es la DEUDA TOTAL actual)
    balance = Column(Float, nullable=False, default=0.0)
    
    # Campos exclusivos para Tarjetas de Crédito (pueden ser null si es CASH/DEBIT)
    credit_limit = Column(Float, nullable=True)
    cutoff_day = Column(Integer, nullable=True)          # Día del mes (1-31)
    payment_deadline_day = Column(Integer, nullable=True) # Día del mes (1-31)

    # Relaciones
    user = relationship("User", back_populates="financial_accounts")
    transactions = relationship("Transaction", back_populates="account", cascade="all, delete-orphan")




