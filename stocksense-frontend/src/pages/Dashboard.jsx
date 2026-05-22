import { useEffect, useState } from "react";
import {
  getDashboardStats,
  getCategoryRankings,
  getTopProducts,
  getAlerts,
} from "../services/api";

function StatCard({ label, value, icon, color }) {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDashboardStats(),
      getCategoryRankings(),
      getTopProducts(5),
      getAlerts(),
    ])
      .then(([s, c, t, a]) => {
        setStats(s);
        setCategories(c);
        setTopProducts(t);
        setAlerts(a);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your inventory and stock health</p>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <StatCard label="Total Products" value={stats?.total_products ?? 0} icon="📦" color="blue" />
        <StatCard label="Low Stock" value={stats?.low_stock ?? 0} icon="🟠" color="orange" />
        <StatCard label="Out of Stock" value={stats?.out_of_stock ?? 0} icon="🔴" color="red" />
        <StatCard label="Overstock" value={stats?.overstock ?? 0} icon="🟡" color="yellow" />
        <StatCard label="Total Units Sold" value={stats?.total_sales ?? 0} icon="💰" color="green" />
      </div>

      <div className="dashboard-grid">
        {/* Alerts Panel */}
        <div className="card">
          <h2 className="card-title">🔔 Active Alerts</h2>
          {alerts.length === 0 ? (
            <p className="empty-state">No urgent alerts — stock looks healthy!</p>
          ) : (
            <ul className="alert-list">
              {alerts.map((a, i) => (
                <li key={i} className={`alert-item alert-item--${a.recommendation.includes("Immediately") ? "red" : a.recommendation.includes("Soon") ? "orange" : "yellow"}`}>
                  <span className="alert-notification">{a.notification}</span>
                  <span className="alert-rec">{a.recommendation}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Category Rankings */}
        <div className="card">
          <h2 className="card-title">🏆 Category Rankings</h2>
          {categories.length === 0 ? (
            <p className="empty-state">No sales data yet. Record some sales to see rankings.</p>
          ) : (
            <table className="rank-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Category</th>
                  <th>Units Sold</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.category}>
                    <td className="rank-num">#{c.rank}</td>
                    <td>{c.category}</td>
                    <td>{c.total_sold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Top Products */}
        <div className="card card--wide">
          <h2 className="card-title">⭐ Top Products</h2>
          {topProducts.length === 0 ? (
            <p className="empty-state">No sales recorded yet.</p>
          ) : (
            <table className="rank-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Units Sold</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p) => (
                  <tr key={p.product_id}>
                    <td className="rank-num">#{p.rank}</td>
                    <td>{p.product_name}</td>
                    <td><span className="badge">{p.category}</span></td>
                    <td>{p.total_sold}</td>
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
