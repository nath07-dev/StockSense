from fastapi import APIRouter
from services.analytics_service import (
    get_dashboard_stats,
    get_category_rankings,
    get_top_products,
    get_sales_trend,
    get_inventory_with_demand_status,
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard")
def dashboard():
    return get_dashboard_stats()


@router.get("/categories")
def category_rankings():
    return get_category_rankings()


@router.get("/top-products")
def top_products(limit: int = 10):
    return get_top_products(limit)


@router.get("/sales-trend")
def sales_trend():
    return get_sales_trend()


@router.get("/inventory-status")
def inventory_status():
    return get_inventory_with_demand_status()
