from fastapi import HTTPException

from app.repositories.task_repository import (
    repository_get_task_by_id,
    repository_update_task,
    repository_delete_task,
    repository_create_task ,
    repository_get_tasks

)

def validate_task_owner(
    task,
    current_user
):

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task no encontrada"
        )

    if task.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="No autorizado"
        )
    
def service_create_task(
    db,
    task_data,
    current_user
):

    return repository_create_task(
        db,
        task_data,
        current_user.id
    )

def service_get_tasks(
    db,
    current_user
):

    return repository_get_tasks(
        db,
        current_user.id
    )

def service_delete_task(
    db,
    task_id,
    current_user
):
    task = repository_get_task_by_id(
        db,
        task_id
    )

    validate_task_owner(
        task,
        current_user
    )

    repository_delete_task(
        db,
        task
    )

    return {
        "message": "Task eliminada"
    }



def service_update_task(
    db,
    task_id,
    task_data,
    current_user
):

    task = repository_get_task_by_id(
        db,
        task_id
    )

    validate_task_owner(
        task,
        current_user
    )

    return repository_update_task(
        db,
        task,
        task_data
    )