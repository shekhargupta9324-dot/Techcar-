from fastapi import APIRouter
from pydantic import BaseModel, Field
from services.recommendation_engine import engine

router = APIRouter()


class RecommendRequest(BaseModel):
    purpose: str = Field(min_length=1, max_length=80)
    budget_range: str = Field(min_length=1, max_length=80)
    fuel_type: str = Field(min_length=1, max_length=80)
    seatingCapacity: int = Field(ge=2, le=12)


@router.post("/recommend")
def get_recommendations(req: RecommendRequest):
    return engine.recommend(req.purpose, req.budget_range, req.fuel_type, req.seatingCapacity)
