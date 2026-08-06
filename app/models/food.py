from sqlalchemy import Column, Integer, String, Float
from app.database import Base
from sqlalchemy.orm import relationship # <-- ¡Faltaba esta importación!


class Food(Base):
    __tablename__ = "foods"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String,
        nullable=False,
        unique=True
    )

    calories_per_100g = Column(
        Float,
        nullable=False
    )

    protein_per_100g = Column(
        Float,
        default=0
    )

    carbs_per_100g = Column(
        Float,
        default=0
    )

    fats_per_100g = Column(
        Float,
        default=0
    )
    
    meal_entries = relationship(
        "MealEntry",
        back_populates="food"
    )