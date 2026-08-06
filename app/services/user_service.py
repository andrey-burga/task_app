
from app.repositories.user_repository import (
    repository_create_user,
    repository_get_user_by_id,
    repository_get_users,
    repository_update_user
)

def service_create_new_user(
        db, user
):
    return repository_create_user(
        db, user
    )


def service_read_users(
        db
):
    return repository_get_users(
        db
    )
    
def service_update_user(
        db, user_id, user_data
):
    return repository_update_user(
        db,user_id,user_data
    )
from app.repositories.user_repository import (
    repository_update_user_status
)


def service_update_user_status(
    db,
    user_id: int,
    status: str
):
    return repository_update_user_status(
        db,
        user_id,
        status
    )
 
def service_read_user(
        db,user_id
):
    return repository_get_user_by_id(
        db,user_id
    )