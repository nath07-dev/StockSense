from fastapi import APIRouter
from services.recommendation_service import generate_recommendations, get_alerts
from services.data_store import get_all_recommendations

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.get("/generate")
def generate():
    """Run recommendation engine against current inventory."""
    return generate_recommendations()


@router.get("/alerts")
def alerts():
    """Return only urgent alerts (low stock, overstock discounts)."""
    return get_alerts()


@router.get("/history")
def history():
    """Return all previously saved recommendations."""
    df = get_all_recommendations()
    return df.to_dict(orient="records")
