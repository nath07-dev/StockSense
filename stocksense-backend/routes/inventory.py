from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.data_store import (
    get_all_products, get_product,
    add_product, update_product, delete_product,
    add_sale, get_all_sales
)

router = APIRouter(prefix="/inventory", tags=["Inventory"])


class ProductCreate(BaseModel):
    name: str
    category: str
    sub_category: Optional[str] = "General"
    stock_quantity: int
    reorder_level: Optional[int] = 10
    price: Optional[float] = 0.0
    avg_discount: Optional[float] = 0.0


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    sub_category: Optional[str] = None
    stock_quantity: Optional[int] = None
    reorder_level: Optional[int] = None
    price: Optional[float] = None
    avg_discount: Optional[float] = None


class SaleCreate(BaseModel):
    product_id: str
    product_name: str
    category: str
    quantity_sold: int
    orders: Optional[int] = 1
    order_date: Optional[str] = None
    ship_date: Optional[str] = None


@router.get("/products")
def list_products():
    df = get_all_products()
    return df.to_dict(orient="records")


@router.get("/products/{product_id}")
def get_single_product(product_id: str):
    p = get_product(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return p


@router.post("/products", status_code=201)
def create_product(body: ProductCreate):
    return add_product(body.model_dump())


@router.put("/products/{product_id}")
def edit_product(product_id: str, body: ProductUpdate):
    updated = update_product(product_id, body.model_dump(exclude_none=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Product not found")
    return updated


@router.delete("/products/{product_id}")
def remove_product(product_id: str):
    ok = delete_product(product_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted"}


@router.post("/sales", status_code=201)
def record_sale(body: SaleCreate):
    return add_sale(body.model_dump())


@router.get("/sales")
def list_sales():
    df = get_all_sales()
    return df.to_dict(orient="records")
