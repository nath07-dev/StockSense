import { useState } from "react";
import { setupShop } from "../services/api";

const BUSINESS_TYPES = [
  "Retail Store",
  "Grocery",
  "Electronics",
  "Clothing & Apparel",
  "Hardware & Tools",
  "Pharmacy",
  "Office Supplies",
  "Other",
];

export default function Setup({ onSetupComplete }) {
  const [form, setForm] = useState({
    shop_name: "",
    owner_name: "",
    business_type: "Retail Store",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.shop_name.trim() || !form.owner_name.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await setupShop(form);
      onSetupComplete(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="setup-page">
      <div className="setup-card">
        <div className="setup-header">
          <span className="setup-logo">📦</span>
          <h1>Welcome to StockSense</h1>
          <p>Set up your shop to get started with intelligent stock monitoring.</p>
        </div>

        <div className="form-group">
          <label>Shop Name</label>
          <input
            name="shop_name"
            value={form.shop_name}
            onChange={handleChange}
            placeholder="e.g. Maria's General Store"
          />
        </div>

        <div className="form-group">
          <label>Owner Name</label>
          <input
            name="owner_name"
            value={form.owner_name}
            onChange={handleChange}
            placeholder="e.g. Maria Santos"
          />
        </div>

        <div className="form-group">
          <label>Business Type</label>
          <select name="business_type" value={form.business_type} onChange={handleChange}>
            {BUSINESS_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {error && <p className="form-error">{error}</p>}

        <button className="btn btn-primary btn-full" onClick={handleSubmit} disabled={loading}>
          {loading ? "Setting up..." : "Get Started →"}
        </button>
      </div>
    </div>
  );
}
