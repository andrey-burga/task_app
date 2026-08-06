from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from app.database import Base
from sqlalchemy.orm import relationship

class MealEntry(Base):
    __tablename__ = "meal_entries"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    grams = Column(
        Float,
        nullable=False
    )

    meal_type = Column(
        String,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    food_id = Column(
        Integer,
        ForeignKey("foods.id")
    )
    
    food = relationship(
        "Food",
        back_populates="meal_entries"
    )