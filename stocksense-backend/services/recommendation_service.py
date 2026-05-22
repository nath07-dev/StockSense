from datetime import datetime
from services.analytics_service import get_inventory_with_demand_status
from services.data_store import save_recommendation
from ml.predictor import predict_demand, predict_restock

RECOMMENDATION_MAP = {
    ("Overstock", "High Demand"): "Maintain Normal Price",
    ("Overstock", "Low Demand"): "Add Discount or Lower Price",
    ("Normal Stock", "High Demand"): "Maintain Current Stock",
    ("Normal Stock", "Low Demand"): "Monitor Product",
    ("Low Stock", "High Demand"): "Restock Soon",
    ("Low Stock", "Low Demand"): "Maintain Current Stock",
    ("Out of Stock", "High Demand"): "Restock Immediately",
    ("Out of Stock", "Low Demand"): "Maintain Normal Price",
}

NOTIFICATION_MAP = {
    "Restock Immediately": "🔴 {name} is out of stock and in high demand — restock immediately.",
    "Restock Soon": "🟠 {name} is running low and demand is high — restock soon.",
    "Add Discount or Lower Price": "🟡 {name} is overstocked with low demand — consider a discount.",
    "Maintain Normal Price": "🟢 {name} — maintain normal price.",
    "Maintain Current Stock": "🟢 {name} — current stock level is appropriate.",
    "Monitor Product": "🔵 {name} has normal stock but low demand — monitor closely.",
}


def generate_recommendations():
    """Generate recommendations for all products and persist to CSV."""
    products = get_inventory_with_demand_status()
    now = datetime.now()
    results = []

    for p in products:
        stock_status = p["stock_status"]
        demand_status = p["demand_status"]
        recommendation = RECOMMENDATION_MAP.get((stock_status, demand_status), "Monitor Product")

        # ML prediction
        try:
            predicted_demand = predict_demand(
                year=now.year,
                month=now.month,
                category=p.get("category", "Office Supplies"),
                sub_category=p.get("sub_category", "General"),
                avg_discount=float(p.get("avg_discount", 0.0)),
                orders=int(p.get("total_sold", 1)),
                prev_quantity=int(p.get("stock_quantity", 0)),
            )
            restock_qty = predict_restock(
                year=now.year,
                month=now.month,
                category=p.get("category", "Office Supplies"),
                sub_category=p.get("sub_category", "General"),
                avg_discount=float(p.get("avg_discount", 0.0)),
                orders=int(p.get("total_sold", 1)),
                prev_quantity=int(p.get("stock_quantity", 0)),
            )
        except Exception:
            predicted_demand = 0.0
            restock_qty = 0

        notification = NOTIFICATION_MAP.get(recommendation, "").format(name=p["name"])

        rec = {
            "product_id": p["id"],
            "product_name": p["name"],
            "category": p["category"],
            "stock_status": stock_status,
            "demand_status": demand_status,
            "recommendation": recommendation,
            "predicted_demand": round(predicted_demand, 2),
            "restock_qty": restock_qty,
            "notification": notification,
        }
        save_recommendation(rec)
        results.append(rec)

    return results


def get_alerts():
    """Return only products needing immediate action."""
    recs = generate_recommendations()
    urgent = ["Restock Immediately", "Restock Soon", "Add Discount or Lower Price"]
    return [r for r in recs if r["recommendation"] in urgent]
