
from fastapi import APIRouter
from sqlalchemy.orm import Session
from app.database import get_db
from fastapi import Depends
from app.services.stats_service import service_get_stats
from app.services.auth_service import service_get_current_user


router = APIRouter(
    prefix="/stats",
    tags=["Stats"]
)

@router.get("/")
def get_stats(
    db: Session = Depends(get_db),
    current_user = Depends(
        service_get_current_user
    )
):

    return service_get_stats(
        db,
        current_user
    )

