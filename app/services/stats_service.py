from datetime import date, timedelta
from app.repositories.stats_repository import repository_get_user_tasks

def service_get_stats(
    db,
    current_user
):

    tasks = repository_get_user_tasks(
        db,
        current_user.id
    )

    total_tasks = len(tasks)

    completed_tasks = len(
        [
            task
            for task in tasks
            if task.completed
        ]
    )
    
    completed_tasks_list = [
        task
        for task in tasks
        if task.completed_at
    ]

    # Unique dates when tasks were completed, sorted from newest to oldest
    completed_dates = sorted(
        {
            task.completed_at.date()
            for task in completed_tasks_list
        },
        reverse=True
    )

    pending_tasks = (
        total_tasks -
        completed_tasks
    )

    completion_rate = (
        0
        if total_tasks == 0
        else round(
            completed_tasks
            * 100
            / total_tasks
        )
    )

    # --- STREAK CALCULATION LOGIC ---
    current_streak = 0
    today = date.today()
    yesterday = today - timedelta(days=1)

    # Only calculate if there are actually completed tasks
    if completed_dates:
        # The streak is only active if the most recent completion was today or yesterday
        if completed_dates[0] in (today, yesterday):
            current_streak = 1
            # Loop through the dates and check if the previous one is exactly 1 day apart
            for i in range(len(completed_dates) - 1):
                if completed_dates[i] - completed_dates[i + 1] == timedelta(days=1):
                    current_streak += 1
                else:
                    break  # The streak is broken

    return {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "completion_rate": completion_rate,
        "current_streak": current_streak
    }