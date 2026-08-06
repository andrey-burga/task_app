from app.models.user_profile import UserProfile
from sqlalchemy.orm import joinedload

def repository_get_profile_by_user_id(db, user_id):
    return (
        db.query(UserProfile)
        .filter(UserProfile.user_id == user_id)
        .first()
    )

def repository_create_profile(db, profile_dict: dict, user_id: int):
    # Ya es un diccionario, solo lo desempaquetamos con **
    profile = UserProfile(
        **profile_dict,
        user_id=user_id
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile

def repository_update_profile(db, profile, profile_dict: dict):
    # Iteramos directamente sobre el diccionario recibido
    for key, value in profile_dict.items():
        setattr(profile, key, value)

    db.commit()
    db.refresh(profile)
    return profile

def repository_get_profiles(db):
    return db.query(UserProfile).options(joinedload(UserProfile.user)).all()