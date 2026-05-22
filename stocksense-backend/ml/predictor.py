import json
import os
import numpy as np

BASE = os.path.dirname(__file__)

# Load feature schema
with open(os.path.join(BASE, "feature_schema.json")) as f:
    SCHEMA = json.load(f)

CATEGORY_CLASSES = SCHEMA["category_encoder_classes"]  # ["Furniture", "Office Supplies", "Technology"]
FEATURES = SCHEMA["features"]

# Try loading models (requires scikit-learn==1.6.1 that matches training env)
try:
    import joblib
    demand_model = joblib.load(os.path.join(BASE, "demand_model_tuned.pkl"))
    restock_model = joblib.load(os.path.join(BASE, "restock_model.pkl"))
    MODELS_LOADED = True
except Exception as e:
    print(f"[ML] Warning: Could not load .pkl models: {e}")
    print("[ML] Falling back to rule-based predictions.")
    MODELS_LOADED = False
    demand_model = None
    restock_model = None


def encode_category(category: str) -> int:
    """Label-encode category to match training."""
    try:
        return CATEGORY_CLASSES.index(category)
    except ValueError:
        return 0  # default to first class


def encode_subcategory(sub_category: str) -> int:
    """Simple hash-based encoding for sub-category."""
    return abs(hash(sub_category)) % 50


def build_feature_vector(
    year: int,
    month: int,
    category: str,
    sub_category: str,
    avg_discount: float,
    orders: int,
    prev_quantity: int,
) -> np.ndarray:
    cat_encoded = encode_category(category)
    sub_encoded = encode_subcategory(sub_category)
    return np.array([[year, month, cat_encoded, sub_encoded, avg_discount, orders, prev_quantity]])


def predict_demand(
    year: int,
    month: int,
    category: str,
    sub_category: str,
    avg_discount: float,
    orders: int,
    prev_quantity: int,
) -> float:
    """Return predicted demand quantity."""
    if MODELS_LOADED and demand_model is not None:
        vec = build_feature_vector(year, month, category, sub_category, avg_discount, orders, prev_quantity)
        return float(demand_model.predict(vec)[0])
    # Rule-based fallback
    base = prev_quantity * 0.8
    discount_boost = avg_discount * 50
    return round(base + discount_boost, 2)


def predict_restock(
    year: int,
    month: int,
    category: str,
    sub_category: str,
    avg_discount: float,
    orders: int,
    prev_quantity: int,
) -> int:
    """Return predicted restock quantity."""
    if MODELS_LOADED and restock_model is not None:
        vec = build_feature_vector(year, month, category, sub_category, avg_discount, orders, prev_quantity)
        return int(restock_model.predict(vec)[0])
    # Rule-based fallback
    return max(0, int(prev_quantity * 0.5))
