from fastapi import HTTPException


from app.services.task_service import validate_task_owner


class FakeUser:
    def __init__(self, id):
        self.id = id


class FakeTask:
    def __init__(self, user_id):
        self.user_id = user_id

def test_validate_owner_ok():

    user = FakeUser(1)

    task = FakeTask(1)

    validate_task_owner(
        task,
        user
    )

import pytest

def test_validate_owner_fail():

    user = FakeUser(1)

    task = FakeTask(2)

    with pytest.raises(
        HTTPException
    ) as exc:

        validate_task_owner(
            task,
            user
        )

    assert exc.value.status_code == 403

def test_task_not_found():

    user = FakeUser(1)

    with pytest.raises(
        HTTPException
    ) as exc:

        validate_task_owner(
            None,
            user
        )

    assert exc.value.status_code == 404