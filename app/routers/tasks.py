from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session
from app.database import get_db


from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse

from app.services.auth_service import service_get_current_user

from app.services.task_service import (
    service_create_task,service_get_tasks,
    service_delete_task, service_update_task
)



router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)




@router.post("/")
def create_new_task(
    task: TaskCreate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):

    return service_create_task(
        db,
        task,
        current_user
    )

@router.get(
    "/",
    response_model=list[TaskResponse]
)
def read_tasks(
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):

    return service_get_tasks(
        db,
        current_user
    )

@router.delete("/{task_id}/")
def remove_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):

    return service_delete_task(
        db,
        task_id,
        current_user
    )
    

@router.patch("/{task_id}/")
def patch_task(
    task_id: int,
    task_data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(service_get_current_user)
):

    return service_update_task(
        db,
        task_id,
        task_data,
        current_user
    )