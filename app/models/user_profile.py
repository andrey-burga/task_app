from sqlalchemy import Column, Integer, String, Float, ForeignKey
from app.database import Base

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer,primary_key=True,index=True)

    age = Column(Integer)

    weight = Column(Float)

    height = Column(Float)

    sex = Column(String)

    activity_level = Column(String)

    goal = Column(String)

    calories_goal = Column(Integer)

    protein_goal = Column(Integer)

    carbs_goal = Column(Integer)

    fats_goal = Column(Integer)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True
    )
