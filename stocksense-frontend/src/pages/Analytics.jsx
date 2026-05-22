import { useEffect, useState } from "react";
import {
  getCategoryRankings,
  getTopProducts,
  getSalesTrend,
  getInventoryStatus,
} from "../services/api";

function SimpleBarChart({ data, labelKey, valueKey, color = "#3b82f6" }) {
  if (!data.length) return <p className="empty-state">No data available.</p>;
  const max = Math.max(...data.map((d) => d[valueKey]));
  return (
    <div className="bar-chart">
      {data.map((d, i) => (
        <div className="bar-row" key={i}>
          <div className="bar-label">{d[labelKey]}</div>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${(d[valueKey] / max) * 100}%`, background: color }}
            />
          </div>
          <div className="bar-value">{d[valueKey]}</div>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const [categories, setCategories] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [trend, setTrend] = useState([]);
  const [invStatus, setInvStatus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getCategoryRankings(),
      getTopProducts(10),
      getSalesTrend(),
      getInventoryStatus(),
    ])
      .then(([c, t, s, i]) => {
        setCategories(c);
        setTopProducts(t);
        setTrend(s);
        setInvStatus(i);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading analytics...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Analytics</h1>
        <p>Sales trends, product demand, and inventory insights</p>
      </div>

      <div className="analytics-grid">
        {/* Category Rankings */}
        <div className="card">
          <h2 className="card-title">📊 Category Performance</h2>
          <SimpleBarChart data={categories} labelKey="category" valueKey="total_sold" color="#3b82f6" />
        </div>

        {/* Monthly Trend */}
        <div className="card">
          <h2 className="card-title">📅 Monthly Sales Trend</h2>
          <SimpleBarChart data={trend} labelKey="month" valueKey="total_sold" color="#10b981" />
        </div>

        {/* Top Products */}
        <div className="card card--wide">
          <h2 className="card-title">⭐ Top Products by Sales</h2>
          <SimpleBarChart data={topProducts} labelKey="product_name" valueKey="total_sold" color="#8b5cf6" />
        </div>

        {/* Inventory Status Table */}
        <div className="card card--wide">
          <h2 className="card-title">📦 Inventory Demand Status</h2>
          {invStatus.length === 0 ? (
            <p className="empty-state">No products added yet.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Units Sold</th>
                  <th>Stock Status</th>
                  <th>Demand</th>
                </tr>
              </thead>
              <tbody>
                {invStatus.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td><span className="badge">{p.category}</span></td>
                    <td>{p.stock_quantity}</td>
                    <td>{p.total_sold}</td>
                    <td>
                      <span className={`badge badge--${
                        p.stock_status === "Out of Stock" ? "red" :
                        p.stock_status === "Low Stock" ? "orange" :
                        p.stock_status === "Overstock" ? "yellow" : "green"
                      }`}>{p.stock_status}</span>
                    </td>
                    <td>
                      <span className={`badge badge--${p.demand_status === "High Demand" ? "blue" : "gray"}`}>
                        {p.demand_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
