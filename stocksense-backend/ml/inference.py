
import joblib
import numpy as np
# Load models
demand_model = joblib.load("models/demand_model.pkl")
restock_model = joblib.load("models/restock_model.pkl")
def predict_demand(input_data):
    return demand_model.predict([input_data])[0]
def predict_restock(input_data):
    return restock_model.predict([input_data])[0]
