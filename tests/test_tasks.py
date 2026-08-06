from unittest.mock import Mock

from app.services.task_service import (
    service_delete_task
)
class FakeUser:
    def __init__(self, id):
        self.id = id

class FakeTask:
    def __init__(
        self,
        id,
        user_id
    ):
        self.id = id
        self.user_id = user_id

