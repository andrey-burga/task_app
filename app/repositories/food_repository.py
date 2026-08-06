from app.models.food import Food


def repository_create_food(
    db,
    food_data
):
    food = Food(
        **food_data.model_dump()
    )

    db.add(food)

    db.commit()

    db.refresh(food)

    return food

def repository_get_foods(db):

    return (
        db.query(Food)
        .order_by(Food.name)
        .all()
    )

def repository_search_foods(
    db,
    query
):
    return (
        db.query(Food)
        .filter(
            Food.name.ilike(
                f"%{query}%"
            )
        )
        .limit(10)
        .all()
    )

