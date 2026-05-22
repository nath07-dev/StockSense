import os
import pandas as pd
from datetime import datetime

BASE = os.path.join(os.path.dirname(__file__), "..", "data")
os.makedirs(BASE, exist_ok=True)

INVENTORY_PATH = os.path.join(BASE, "inventory.csv")
SALES_PATH = os.path.join(BASE, "sales.csv")
RECOMMENDATIONS_PATH = os.path.join(BASE, "recommendations.csv")
SHOP_PATH = os.path.join(BASE, "shop.csv")

# ---------- schema defaults ----------
INVENTORY_COLS = [
    "id", "name", "category", "sub_category",
    "stock_quantity", "reorder_level", "price", "avg_discount",
    "created_at", "updated_at"
]
SALES_COLS = [
    "id", "product_id", "product_name", "category",
    "quantity_sold", "orders", "order_date", "ship_date"
]
RECOMMENDATION_COLS = [
    "id", "product_id", "product_name", "category",
    "stock_status", "demand_status", "recommendation",
    "predicted_demand", "restock_qty", "generated_at"
]
SHOP_COLS = ["shop_name", "owner_name", "business_type", "setup_at"]


def _read(path, cols):
    if os.path.exists(path):
        df = pd.read_csv(path)
        for c in cols:
            if c not in df.columns:
                df[c] = None
        return df
    return pd.DataFrame(columns=cols)


def _write(df, path):
    df.to_csv(path, index=False)


# ---------- Shop ----------
def get_shop():
    df = _read(SHOP_PATH, SHOP_COLS)
    if df.empty:
        return None
    return df.iloc[0].to_dict()


def save_shop(shop_name, owner_name, business_type):
    df = pd.DataFrame([{
        "shop_name": shop_name,
        "owner_name": owner_name,
        "business_type": business_type,
        "setup_at": datetime.now().isoformat()
    }])
    _write(df, SHOP_PATH)
    return df.iloc[0].to_dict()


# ---------- Inventory ----------
def get_all_products():
    return _read(INVENTORY_PATH, INVENTORY_COLS)


def get_product(product_id: str):
    df = get_all_products()
    row = df[df["id"] == product_id]
    return row.iloc[0].to_dict() if not row.empty else None


def add_product(data: dict):
    df = get_all_products()
    now = datetime.now().isoformat()
    new_id = f"P{len(df)+1:04d}"
    row = {
        "id": new_id,
        "name": data["name"],
        "category": data["category"],
        "sub_category": data.get("sub_category", "General"),
        "stock_quantity": data["stock_quantity"],
        "reorder_level": data.get("reorder_level", 10),
        "price": data.get("price", 0.0),
        "avg_discount": data.get("avg_discount", 0.0),
        "created_at": now,
        "updated_at": now,
    }
    df = pd.concat([df, pd.DataFrame([row])], ignore_index=True)
    _write(df, INVENTORY_PATH)
    return row


def update_product(product_id: str, data: dict):
    df = get_all_products()
    idx = df.index[df["id"] == product_id].tolist()
    if not idx:
        return None
    for k, v in data.items():
        if k in df.columns:
            df.at[idx[0], k] = v
    df.at[idx[0], "updated_at"] = datetime.now().isoformat()
    _write(df, INVENTORY_PATH)
    return df.loc[idx[0]].to_dict()


def delete_product(product_id: str):
    df = get_all_products()
    before = len(df)
    df = df[df["id"] != product_id]
    _write(df, INVENTORY_PATH)
    return len(df) < before


# ---------- Sales ----------
def get_all_sales():
    return _read(SALES_PATH, SALES_COLS)


def add_sale(data: dict):
    df = get_all_sales()
    now = datetime.now().isoformat()
    new_id = f"S{len(df)+1:04d}"
    row = {
        "id": new_id,
        "product_id": data["product_id"],
        "product_name": data["product_name"],
        "category": data["category"],
        "quantity_sold": data["quantity_sold"],
        "orders": data.get("orders", 1),
        "order_date": data.get("order_date", now[:10]),
        "ship_date": data.get("ship_date", now[:10]),
    }
    df = pd.concat([df, pd.DataFrame([row])], ignore_index=True)
    _write(df, SALES_PATH)

    # Also reduce stock
    inv = get_all_products()
    idx = inv.index[inv["id"] == data["product_id"]].tolist()
    if idx:
        inv.at[idx[0], "stock_quantity"] = max(
            0, int(inv.at[idx[0], "stock_quantity"]) - int(data["quantity_sold"])
        )
        inv.at[idx[0], "updated_at"] = now
        _write(inv, INVENTORY_PATH)
    return row


# ---------- Recommendations ----------
def get_all_recommendations():
    return _read(RECOMMENDATIONS_PATH, RECOMMENDATION_COLS)


def save_recommendation(data: dict):
    df = get_all_recommendations()
    new_id = f"R{len(df)+1:04d}"
    row = {**data, "id": new_id, "generated_at": datetime.now().isoformat()}
    df = pd.concat([df, pd.DataFrame([row])], ignore_index=True)
    _write(df, RECOMMENDATIONS_PATH)
    return row
