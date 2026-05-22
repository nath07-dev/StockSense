# StockSense

**Intelligent Stock Monitoring and Restocking Recommendation System**

---

## Project Structure

```
stocksense/
├── stocksense-backend/       # FastAPI backend
│   ├── main.py               # App entrypoint
│   ├── requirements.txt
│   ├── routes/
│   │   ├── inventory.py      # Product & sales endpoints
│   │   ├── analytics.py      # Stats, rankings, trends
│   │   └── recommendations.py
│   ├── services/
│   │   ├── data_store.py     # CSV read/write layer
│   │   ├── analytics_service.py
│   │   └── recommendation_service.py
│   ├── ml/
│   │   ├── predictor.py      # ML wrapper with fallback
│   │   ├── inference.py      # Original inference script
│   │   ├── feature_schema.json
│   │   ├── demand_model_tuned.pkl
│   │   ├── restock_model.pkl
│   │   └── demand_model.pkl
│   └── data/                 # Auto-created CSV storage
│
└── stocksense-frontend/      # React + Vite frontend
    ├── src/
    │   ├── App.jsx
    │   ├── index.css
    │   ├── main.jsx
    │   ├── pages/
    │   │   ├── Setup.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Inventory.jsx
    │   │   ├── Analytics.jsx
    │   │   └── Recommendations.jsx
    │   ├── components/
    │   │   └── Sidebar.jsx
    │   └── services/
    │       └── api.js
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Setup and Running

### 1. Backend

```bash
cd stocksense-backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install dependencies
# IMPORTANT: use scikit-learn==1.6.1 to match the trained .pkl models
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

API will be at: `http://localhost:8000`  
API docs (Swagger): `http://localhost:8000/docs`

> **Note on ML models:** The `.pkl` files were trained with scikit-learn 1.6.1.
> If you use a different version, `predictor.py` will automatically fall back
> to a rule-based prediction so the system still works.

---

### 2. Frontend

```bash
cd stocksense-frontend

# Copy env file
cp .env.example .env

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend will be at: `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint                      | Description                          |
|--------|-------------------------------|--------------------------------------|
| GET    | `/`                           | Health check                         |
| GET    | `/shop`                       | Get shop info                        |
| POST   | `/shop/setup`                 | Create shop                          |
| GET    | `/inventory/products`         | List all products                    |
| POST   | `/inventory/products`         | Add product                          |
| PUT    | `/inventory/products/{id}`    | Update product                       |
| DELETE | `/inventory/products/{id}`    | Delete product                       |
| POST   | `/inventory/sales`            | Record a sale (auto-deducts stock)   |
| GET    | `/inventory/sales`            | List all sales                       |
| GET    | `/analytics/dashboard`        | Stats summary                        |
| GET    | `/analytics/categories`       | Category rankings                    |
| GET    | `/analytics/top-products`     | Top products by sales                |
| GET    | `/analytics/sales-trend`      | Monthly sales trend                  |
| GET    | `/analytics/inventory-status` | Products with demand/stock labels    |
| GET    | `/recommendations/generate`   | Run ML engine, get recommendations   |
| GET    | `/recommendations/alerts`     | Urgent alerts only                   |
| GET    | `/recommendations/history`    | All saved recommendations            |

---

## ML Feature Schema

The models expect these features in order:

| Feature        | Description                          |
|----------------|--------------------------------------|
| Year           | Current year (e.g. 2024)             |
| Month          | Month number (1–12)                  |
| Category       | Label-encoded: 0=Furniture, 1=Office Supplies, 2=Technology |
| Sub_Category   | Hash-encoded sub-category            |
| Avg_Discount   | Average discount rate (0.0–1.0)      |
| Orders         | Number of orders / units sold        |
| Prev_Quantity  | Previous stock quantity              |

---

## Recommendation Logic

| Stock Status  | Demand      | Recommendation              |
|---------------|-------------|-----------------------------|
| Overstock     | High Demand | Maintain Normal Price        |
| Overstock     | Low Demand  | Add Discount or Lower Price  |
| Normal Stock  | High Demand | Maintain Current Stock       |
| Normal Stock  | Low Demand  | Monitor Product              |
| Low Stock     | High Demand | Restock Soon                 |
| Low Stock     | Low Demand  | Maintain Current Stock       |
| Out of Stock  | High Demand | Restock Immediately          |
| Out of Stock  | Low Demand  | Maintain Normal Price        |

---

## Tech Stack

| Layer          | Technologies                               |
|----------------|--------------------------------------------|
| Frontend       | React.js, React Router DOM, Vite, ESLint   |
| Backend        | FastAPI, Uvicorn, Pydantic, Python         |
| ML             | Scikit-learn, Joblib, Pandas, NumPy        |
| API Comms      | REST API, JSON, CORS Middleware            |
| Dev Tools      | npm, pip, Git-ready structure              |
