from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from routes.inventory import router as inventory_router
from routes.analytics import router as analytics_router
from routes.recommendations import router as recommendations_router
from services.data_store import get_shop, save_shop

app = FastAPI(
    title="StockSense API",
    description="Intelligent Stock Monitoring and Restocking Recommendation System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, set to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(inventory_router)
app.include_router(analytics_router)
app.include_router(recommendations_router)


class ShopSetup(BaseModel):
    shop_name: str
    owner_name: str
    business_type: str


@app.get("/")
def root():
    return {"message": "StockSense API is running", "docs": "/docs"}


@app.get("/shop")
def get_shop_info():
    shop = get_shop()
    return shop or {}


@app.post("/shop/setup")
def setup_shop(body: ShopSetup):
    return save_shop(body.shop_name, body.owner_name, body.business_type)
