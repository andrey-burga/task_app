from app.models.user import User
from sqlalchemy.exc import IntegrityError
import logging
logger = logging.getLogger(__name__)
def repository_get_users(db):

    return db.query(User).all()

def repository_get_user_by_id(db, user_id):
    
    user = db.query(User).filter(User.id == user_id).first()
    if user:
            # Si usas SQLAlchemy moderno o Pydantic, puedes ver los atributos así:
        print({c.name: getattr(user, c.name) for c in user.__table__.columns})
    else:
        print("No se encontró ningún usuario con ese ID.")

    return user


def repository_update_user_status(
    db,
    user_id: int,
    status: str
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        return None

    user.status = status

    db.commit()
    db.refresh(user)

    return user

def repository_update_user(db, user_id, user_data):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        return None

    try:
        if hasattr(user_data, 'username') and user_data.username is not None:
            user.username = user_data.username

        if hasattr(user_data, 'email') and user_data.email is not None:
            user.email = user_data.email

        if hasattr(user_data, 'avatar_url') and user_data.avatar_url is not None:
            user.avatar_url = user_data.avatar_url

        if hasattr(user_data, 'role') and user_data.role is not None:
            user.role = user_data.role

        db.commit()
        db.refresh(user)
        return user

    except IntegrityError:
        db.rollback()
        raise ValueError("El username o email ya están en uso por otro usuario.")
    

def repository_create_user(db, user_data):

    try:

        user = User(
            username=user_data.username,
            email=user_data.email
        )

        db.add(user)

        db.commit()

        db.refresh(user)

        return user

    except IntegrityError:

        db.rollback()

        raise ValueError("Username or email already exists.")
    
