
from app.models.task import Task
from datetime import datetime

def repository_create_task(
    db,
    task_data,
    user_id
):

    task = Task(
        title=task_data.title,
        description=task_data.description,
        user_id=user_id
        
    )

    db.add(task)

    db.commit()

    db.refresh(task)

    return task

def repository_get_tasks(
    db,
    user_id
):

    return (
        db.query(Task)
        .filter(
            Task.user_id == user_id
        )
        .all()
    )

def repository_get_task_by_id(
    db,
    task_id
):

    return (
        db.query(Task)
        .filter(Task.id == task_id)
        .first()
    )

def repository_delete_task(
    db,
    task
):

    db.delete(task)
    db.commit()

    

def repository_update_task(db, task, task_data):
    update_data = task_data.model_dump(
        exclude_unset=True
    )
    task.completed = task_data.completed

    if task.completed:
        task.completed_at = datetime.utcnow()
    else:
        task.completed_at = None
        
    for key, value in update_data.items():
        setattr(task, key, value)
        
    db.commit()
    db.refresh(task)
    return task