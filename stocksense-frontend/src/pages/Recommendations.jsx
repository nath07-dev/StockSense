import { useEffect, useState } from "react";
import { generateRecommendations } from "../services/api";

const REC_COLORS = {
  "Restock Immediately": "red",
  "Restock Soon": "orange",
  "Add Discount or Lower Price": "yellow",
  "Maintain Normal Price": "green",
  "Maintain Current Stock": "green",
  "Monitor Product": "blue",
};

export default function Recommendations() {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    return generateRecommendations()
      .then(setRecs)
      .catch(console.error)
      .finally(() => { setLoading(false); setRefreshing(false); });
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="page-loading">Generating recommendations...</div>;

  const urgent = recs.filter((r) =>
    ["Restock Immediately", "Restock Soon", "Add Discount or Lower Price"].includes(r.recommendation)
  );
  const normal = recs.filter((r) => !urgent.includes(r));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Recommendations</h1>
          <p>ML-powered restocking and pricing suggestions</p>
        </div>
        <button className="btn btn-primary" onClick={() => load(true)} disabled={refreshing}>
          {refreshing ? "Refreshing..." : "🔄 Refresh"}
        </button>
      </div>

      {recs.length === 0 ? (
        <div className="card empty-card">
          <p>No products to analyze. Add products and sales data first.</p>
        </div>
      ) : (
        <>
          {urgent.length > 0 && (
            <div className="rec-section">
              <h2 className="section-title">⚠️ Needs Attention ({urgent.length})</h2>
              <div className="rec-grid">
                {urgent.map((r, i) => (
                  <RecCard key={i} rec={r} />
                ))}
              </div>
            </div>
          )}

          <div className="rec-section">
            <h2 className="section-title">✅ All Products ({recs.length})</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Demand</th>
                  <th>Predicted Demand</th>
                  <th>Restock Qty</th>
                  <th>Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {recs.map((r, i) => (
                  <tr key={i}>
                    <td>{r.product_name}</td>
                    <td><span className="badge">{r.category}</span></td>
                    <td>
                      <span className={`badge badge--${
                        r.stock_status === "Out of Stock" ? "red" :
                        r.stock_status === "Low Stock" ? "orange" :
                        r.stock_status === "Overstock" ? "yellow" : "green"
                      }`}>{r.stock_status}</span>
                    </td>
                    <td>
                      <span className={`badge badge--${r.demand_status === "High Demand" ? "blue" : "gray"}`}>
                        {r.demand_status}
                      </span>
                    </td>
                    <td>{r.predicted_demand}</td>
                    <td>{r.restock_qty}</td>
                    <td>
                      <span className={`badge badge--${REC_COLORS[r.recommendation] || "gray"}`}>
                        {r.recommendation}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function RecCard({ rec }) {
  const color = REC_COLORS[rec.recommendation] || "gray";
  return (
    <div className={`rec-card rec-card--${color}`}>
      <div className="rec-card-header">
        <strong>{rec.product_name}</strong>
        <span className="badge">{rec.category}</span>
      </div>
      <p className="rec-notification">{rec.notification}</p>
      <div className="rec-meta">
        <span>Predicted demand: <strong>{rec.predicted_demand}</strong></span>
        {rec.restock_qty > 0 && <span>Restock: <strong>{rec.restock_qty} units</strong></span>}
      </div>
    </div>
  );
}
