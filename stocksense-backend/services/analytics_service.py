import pandas as pd
from services.data_store import get_all_products, get_all_sales


def get_dashboard_stats():
    inv = get_all_products()
    sales = get_all_sales()

    total_products = len(inv)
    low_stock = 0
    out_of_stock = 0
    overstock = 0

    if not inv.empty:
        inv["stock_quantity"] = pd.to_numeric(inv["stock_quantity"], errors="coerce").fillna(0)
        inv["reorder_level"] = pd.to_numeric(inv["reorder_level"], errors="coerce").fillna(10)
        low_stock = int(((inv["stock_quantity"] > 0) & (inv["stock_quantity"] <= inv["reorder_level"])).sum())
        out_of_stock = int((inv["stock_quantity"] == 0).sum())
        overstock = int((inv["stock_quantity"] > inv["reorder_level"] * 3).sum())

    total_sales = 0
    if not sales.empty:
        sales["quantity_sold"] = pd.to_numeric(sales["quantity_sold"], errors="coerce").fillna(0)
        total_sales = int(sales["quantity_sold"].sum())

    return {
        "total_products": total_products,
        "low_stock": low_stock,
        "out_of_stock": out_of_stock,
        "overstock": overstock,
        "total_sales": total_sales,
    }


def get_category_rankings():
    sales = get_all_sales()
    if sales.empty:
        return []
    sales["quantity_sold"] = pd.to_numeric(sales["quantity_sold"], errors="coerce").fillna(0)
    ranked = (
        sales.groupby("category")["quantity_sold"]
        .sum()
        .reset_index()
        .rename(columns={"quantity_sold": "total_sold"})
        .sort_values("total_sold", ascending=False)
    )
    ranked["rank"] = range(1, len(ranked) + 1)
    return ranked.to_dict(orient="records")


def get_top_products(limit: int = 10):
    sales = get_all_sales()
    if sales.empty:
        return []
    sales["quantity_sold"] = pd.to_numeric(sales["quantity_sold"], errors="coerce").fillna(0)
    ranked = (
        sales.groupby(["product_id", "product_name", "category"])["quantity_sold"]
        .sum()
        .reset_index()
        .rename(columns={"quantity_sold": "total_sold"})
        .sort_values("total_sold", ascending=False)
        .head(limit)
    )
    ranked["rank"] = range(1, len(ranked) + 1)
    return ranked.to_dict(orient="records")


def get_sales_trend():
    """Monthly sales trend grouped by month."""
    sales = get_all_sales()
    if sales.empty:
        return []
    sales["quantity_sold"] = pd.to_numeric(sales["quantity_sold"], errors="coerce").fillna(0)
    sales["order_date"] = pd.to_datetime(sales["order_date"], errors="coerce")
    sales = sales.dropna(subset=["order_date"])
    sales["month"] = sales["order_date"].dt.to_period("M").astype(str)
    trend = (
        sales.groupby("month")["quantity_sold"]
        .sum()
        .reset_index()
        .rename(columns={"quantity_sold": "total_sold"})
        .sort_values("month")
    )
    return trend.to_dict(orient="records")


def get_inventory_with_demand_status():
    """Returns each product with stock_status and demand_status labels."""
    inv = get_all_products()
    sales = get_all_sales()

    if inv.empty:
        return []

    inv["stock_quantity"] = pd.to_numeric(inv["stock_quantity"], errors="coerce").fillna(0)
    inv["reorder_level"] = pd.to_numeric(inv["reorder_level"], errors="coerce").fillna(10)

    # Compute total sold per product
    sold_map = {}
    if not sales.empty:
        sales["quantity_sold"] = pd.to_numeric(sales["quantity_sold"], errors="coerce").fillna(0)
        sold_map = sales.groupby("product_id")["quantity_sold"].sum().to_dict()

    results = []
    for _, row in inv.iterrows():
        qty = row["stock_quantity"]
        reorder = row["reorder_level"]
        sold = sold_map.get(row["id"], 0)

        if qty == 0:
            stock_status = "Out of Stock"
        elif qty <= reorder:
            stock_status = "Low Stock"
        elif qty > reorder * 3:
            stock_status = "Overstock"
        else:
            stock_status = "Normal Stock"

        # Simple demand threshold: >20 sold = high
        demand_status = "High Demand" if sold >= 20 else "Low Demand"

        results.append({
            **row.to_dict(),
            "total_sold": sold,
            "stock_status": stock_status,
            "demand_status": demand_status,
        })
    return results
