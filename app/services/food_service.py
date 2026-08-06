
from app.repositories.food_repository import repository_create_food,repository_search_foods,repository_get_foods

def service_create_food(
    db,
    food_data
):
    return repository_create_food(
        db,
        food_data
    )

def service_get_foods(db):

    return repository_get_foods(db)


def service_search_foods(
    db,
    query
):
    return repository_search_foods(
        db,
        query
    )