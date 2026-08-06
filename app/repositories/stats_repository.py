from app.models.task import Task

def repository_get_user_tasks(
    db,
    user_id
):
    return (
        db.query(Task)
        .filter(Task.user_id == user_id)
        .all()
    )